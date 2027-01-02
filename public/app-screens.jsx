// ═══════════════════════════════════════════
//  PIXEL PARTIES — SCREEN COMPONENTS
//  AuthScreen, MainMenu, ProfileScreen, ShopScreen
// ═══════════════════════════════════════════
const { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, useContext } = React;
const { api, socket, AppContext, CardMini, cardImageUrl,
        typeColor, skinImageUrl, CardTooltipContent, isDeckLegal } = window;
const { ALL_CARDS, CARDS_BY_NAME, AVAILABLE_CARDS, AVAILABLE_MAP, SKINS_DB } = window;
const { useAntoniaPresent, setAntoniaPresent, tutorialStartsWithAntonia } = window;
const { GlanzBand, LotsenGlanz, PpVerlauf } = window;
const { FramedImg, useFramedSrc } = window;   // Rang-Rahmen durch Duplikate (app-shared.jsx, public/rank-frames.js)   // v1264: Glanzband + Lotsen-Schein; W86u2: Pixel-Schleier (Dither)

// Eye / eye-off sprites for the password show/hide toggle (PixelIcon sprites `auge` / `augeZu` in app-shared.jsx; 11x7 sprite pixels at 2 px, colour = currentColor).
const EyeIcon = () => <PixelIcon name="auge" style={{ width: 22, height: 14 }} />;
const EyeOffIcon = () => <PixelIcon name="augeZu" style={{ width: 22, height: 14 }} />;

// Google-"G" als Pixelsprite (11x11, 2 px je Pixel, nur <rect>, crispEdges) statt des Vektorlogos. Abweichung von der Marke: vereinfachte Rasterform, gleiche vier Markenfarben.
const GOOGLE_G_ZEILEN = [
  '...RRRRR...',
  '..RRRRRRR..',
  '.RRR...RRR.',
  'YYY........',
  'YY.........',
  'YY...BBBBBB',
  'YY...BBBBBB',
  'YYG.....BBB',
  '.GGG...GBB.',
  '..GGGGGGG..',
  '...GGGGG...',
];
const GOOGLE_G_FARBEN = { R: '#e92f38', Y: '#ffc61c', G: '#2ca058', B: '#4580f6' };
const GoogleGSprite = React.memo(function GoogleGSprite() {
  const rects = [];
  GOOGLE_G_ZEILEN.forEach((zeile, y) => {
    for (let x = 0; x < zeile.length;) {
      const c = zeile[x];
      if (c === '.') { x++; continue; }
      let e = x; while (e < zeile.length && zeile[e] === c) e++;
      rects.push(<rect key={x + ',' + y} x={x} y={y} width={e - x} height="1" fill={GOOGLE_G_FARBEN[c]} />);
      x = e;
    }
  });
  return (
    <svg width="22" height="22" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true" focusable="false" data-pp-px="aus">{rects}</svg>
  );
});

// Text input with an inline show/hide toggle. Reused by the auth screen
// and the profile password-change form.
function PasswordInput({ value, onChange, placeholder, onEnter, autoFocus, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-field">
      <input data-pp-tastatur="an"
        className="input" type={show ? 'text' : 'password'} placeholder={placeholder}
        value={value} autoFocus={autoFocus} autoComplete={autoComplete || 'current-password'}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && onEnter) onEnter(); }}
      />
      <button type="button" className="pw-toggle" tabIndex={-1}
        aria-label={show ? 'Hide password' : 'Show password'}
        onClick={() => setShow(s => !s)}>
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
window.PasswordInput = PasswordInput;

// Button that opens the community Discord invite in a new tab. Reused on
// the auth/title screen (compact pill) and the main menu (`block` — a
// full-width banner whose logo fills the width, so its height scales with
// it). Returned by the auth/title screen and the main menu.
function DiscordButton({ size = 22, label, block, style, className }) {
  return (
    <a href="https://discord.gg/K8PFRjr" target="_blank" rel="noopener noreferrer"
      className={'discord-btn' + (block ? ' discord-btn--block' : '') + (className ? ' ' + className : '')}
      title="Join our Discord" style={style}>
      {/* Pixel-Logo statt Vektor-Marke — passt zu den Pixel-Knoepfen. */}
      <PixelIcon name="discord" className="discord-btn-logo" style={block ? undefined : { width: size }} />
      {label && !block && <span className="discord-btn-label">{label}</span>}
    </a>
  );
}
window.DiscordButton = DiscordButton;

// Inline currency coin — used in place of a spelled-out "SC" so the coin
// icon alone signifies money. `size` in px.
const CoinIcon = ({ size = 14, style }) => (
  <img src="/data/sc.png" alt="coins" draggable={false}
    style={{ width: size, height: size, imageRendering: 'pixelated', verticalAlign: 'middle', ...style }} />
);

// ═══════════════════════════════════════════
//  TUTORIAL FLOW (shared)
//  Drives the "How to Play" tutorial system used by both the main menu's
//  HOW TO PLAY button and the VS-CPU screen's Tutorial Raccoon. The hook
//  owns the tutorial list, the live attempt board state, and the Monia-Bot
//  intro textboxes. The CALLER owns: when the browser is open, BGM, the
//  Escape key, and rendering the GameBoard while an attempt is in progress
//  (both menus already do the latter for their other game modes).
// ═══════════════════════════════════════════
function useTutorialFlow(open) {
  const { notify } = useContext(AppContext);
  const [tutorialList, setTutorialList] = useState(null);
  const [tutorialAttemptState, setTutorialAttemptState] = useState(null);
  const tutorialAttemptRoom = useRef(null);

  // Fetch the tutorial list whenever the browser opens.
  useEffect(() => {
    if (!open) return;
    socket.emit('get_tutorials');
    const onList = (list) => setTutorialList(list);
    socket.on('tutorial_list', onList);
    return () => socket.off('tutorial_list', onList);
  }, [open]);

  // Receive the board state for a running tutorial attempt.
  useEffect(() => {
    if (!open) return;
    // Verbindungswaechter: nach einem Wiederverbinden muss der Server binnen 5 s den Tutorial-Zustand neu senden (Raum bleibt 3 min erhalten).
    // Kommt nichts (Raum weg, z. B. Server neu gestartet), wuerde das Brett weiter stehen und jede Eingabe ins Leere gehen — dann klar abbrechen.
    let waechter = 0;
    const onConnect = () => {
      if (!tutorialAttemptRoom.current) return;
      clearTimeout(waechter);
      waechter = setTimeout(() => {
        if (!tutorialAttemptRoom.current) return;
        notify('Connection lost — the tutorial ended. Please start it again.', 'error');
        setTutorialAttemptState(null);
        tutorialAttemptRoom.current = null;
        tutorialIntroShownRef.current = null;
        window._currentTutorialNum = null;
        if (window.setTutorialFigurenGesperrt) window.setTutorialFigurenGesperrt(false);
        socket.emit('get_tutorials');
      }, 5000);
    };
    const onGameState = (state) => {
      clearTimeout(waechter);
      if (state.isPuzzle && state.isTutorial && !window._tutorialGaveUp) {
        tutorialAttemptRoom.current = state.roomId;
        setTutorialAttemptState(state);
      }
    };
    socket.on('connect', onConnect);
    const onError = (msg) => {
      // Der Start ist gescheitert: die Figuren-Sperre (s. startTutorialAttempt)
      // darf nicht auf ein Gespraech warten, das nie kommt.
      if (window.setTutorialFigurenGesperrt) window.setTutorialFigurenGesperrt(false);
      notify('Tutorial error: ' + msg, 'error');
    };
    socket.on('game_state', onGameState);
    socket.on('puzzle_error', onError);
    return () => { clearTimeout(waechter); socket.off('connect', onConnect); socket.off('game_state', onGameState); socket.off('puzzle_error', onError); };
  }, [open, notify]);

  // Show the Monia-Bot intro textbox when a stage's board first loads (and
  // again on a retry, which arrives under a new roomId).
  const tutorialIntroShownRef = useRef(null);
  const tutorialRoomIdRef = useRef(null);
  useEffect(() => {
    if (!tutorialAttemptState) {
      // Kein Tutorial mehr: der angezeigte Gegner faellt zurueck auf "CPU".
      tutorialRoomIdRef.current = null;
      if (window.setTutorialGegner) window.setTutorialGegner(null);
      if (window.setTutorialFigurenGesperrt) window.setTutorialFigurenGesperrt(false);
      return;
    }
    if (tutorialAttemptState.result) return;
    if (tutorialAttemptState.roomId !== tutorialRoomIdRef.current) {
      tutorialRoomIdRef.current = tutorialAttemptState.roomId;
      tutorialIntroShownRef.current = null;
      // Retry: derselbe Versuch von vorn, aber OHNE die Einleitung noch einmal abzuspielen (Marke setzt der Retry-Knopf im Kampffeld).
      const retry = !!window._ppTutorialRetry;
      window._ppTutorialRetry = false;
      if (retry && window._currentTutorialNum) tutorialIntroShownRef.current = window._currentTutorialNum;
      // Neuer Durchgang (auch ein Retry): Gegner ist, wer zuerst spricht.
      if (window.setTutorialGegner && window.tutorialErsterSprecher) {
        window.setTutorialGegner(window.tutorialErsterSprecher(window._currentTutorialNum));
      }
      // ... und die Helden-Figuren warten wieder auf das Ende der Einleitung.
      if (window.setTutorialFigurenGesperrt) {
        window.setTutorialFigurenGesperrt(!retry && !!(window.TUTORIAL_SCRIPTS || {})[window._currentTutorialNum]?.intro);
      }
    }
    const num = window._currentTutorialNum;
    if (!num || tutorialIntroShownRef.current === num) return;
    const script = (window.TUTORIAL_SCRIPTS || {})[num];
    if (script?.intro) {
      tutorialIntroShownRef.current = num;
      setTimeout(() => {
        const introPages = Array.isArray(script.intro) ? script.intro : undefined;
        const introText = typeof script.intro === 'string' ? script.intro : undefined;
        showTextBox({
          speaker: '/MoniaBot.png',
          speakerName: 'Monia Bot',
          ...(introPages ? { pages: introPages } : { text: introText }),
          ...(script.opts || {}),
        });
      }, 600);
    }
  }, [tutorialAttemptState]);

  const startTutorialAttempt = useCallback((tutorial) => {
    window._currentTutorialNum = tutorial.num;
    window._currentTutorialRetryId = tutorial.tutorialId;
    window._tutorialGaveUp = false;
    // Die Helden-Figuren bleiben aus den Karten, bis die Einleitung durch
    // ist. Gesperrt wird HIER, noch vor dem Brettaufbau — im Zustands-Effekt
    // unten waere das Brett schon einen Augenblick mit Figuren gezeichnet.
    if (window.setTutorialFigurenGesperrt) {
      window.setTutorialFigurenGesperrt(!!(window.TUTORIAL_SCRIPTS || {})[tutorial.num]?.intro);
    }
    socket.emit('start_tutorial_attempt', { tutorialId: tutorial.tutorialId });
  }, []);

  const onTutorialAttemptLeave = useCallback(() => {
    const roomId = tutorialAttemptRoom.current;
    const result = tutorialAttemptState?.result;
    if (roomId) socket.emit('leave_game', { roomId });
    setTutorialAttemptState(null);
    tutorialAttemptRoom.current = null;
    tutorialIntroShownRef.current = null;
    window._currentTutorialNum = null;
    if (window.setTutorialFigurenGesperrt) window.setTutorialFigurenGesperrt(false);
    socket.emit('get_tutorials');
    if (result) {
      const success = result.isPuzzle && result.puzzleResult === 'success';
      notify(success ? '📖 Stage cleared!' : 'Stage not cleared — try again!', success ? 'success' : 'info');
    }
  }, [tutorialAttemptState, notify]);

  return { tutorialList, tutorialAttemptState, startTutorialAttempt, onTutorialAttemptLeave };
}

// Modal listing the tutorial missions (with progression locks) plus an
// always-available rules entry. Presentational — the caller owns open state
// and supplies onViewRules (the menu navigates to the Rules screen; the
// VS-CPU screen, reachable by guests who can't change screens, shows Rules
// in place).
function TutorialBrowserModal({ onClose, tutorialList, onStart, onViewRules }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="menu-popup-dither pp-fenster" style={{ background: 'var(--bg2)', width: 'min(440px, calc(94 * var(--vw)))', maxHeight: 'calc(94 * var(--vh))', display: 'flex', flexDirection: 'column' }}>
        <div className="pp-fenster-kopf" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', position: 'relative', flexShrink: 0 }}>
          <h3 className="orbit-font title-outline" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)', margin: 0, whiteSpace: 'nowrap', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>HOW TO PLAY</h3>
          <button className="btn" onClick={onClose} style={{ padding: '2px 10px', fontSize: 10 }}>✕</button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '10px 20px 18px' }}>
          {tutorialList === null ? (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 30, fontSize: 13 }}>Loading tutorials...</div>
          ) : tutorialList.length === 0 ? (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 30, fontSize: 13 }}>No tutorials available yet.</div>
          ) : (
            tutorialList.map((t) => (
              <button key={t.tutorialId} className="btn" disabled={t.locked}
                onClick={() => { if (!t.locked) onStart(t); }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 12px', fontSize: 13, marginBottom: 3, borderColor: 'rgba(251,30,169,.25)', color: t.locked ? 'var(--text2)' : 'var(--text1)', textAlign: 'left', justifyContent: 'flex-start', opacity: t.locked ? 0.55 : 1, cursor: t.locked ? 'not-allowed' : 'pointer' }}>
                <span style={{ color: t.locked ? 'var(--text2)' : (t.completed ? '#4ceb70' : 'var(--bg4)'), fontSize: 16, width: 20, textAlign: 'center' }}>
                  {t.locked ? '🔒' : (t.completed ? '✓' : '○')}
                </span>
                <span style={{ color: t.locked ? 'var(--text2)' : '#fb1ea9', fontSize: 11, width: 24, flexShrink: 0 }}>{t.num}.</span>
                <span style={{ flex: 1 }}>{t.name}</span>
                {t.locked
                  ? <span style={{ fontSize: 9, color: 'var(--text2)' }}>LOCKED</span>
                  : (t.completed && <span style={{ fontSize: 9, color: 'var(--text2)' }}>CLEARED</span>)}
              </button>
            ))
          )}
          {/* Always-available rules entry — bottom-most, never locked. */}
          <button className="btn" onClick={onViewRules}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 12px', fontSize: 13, marginTop: 8, borderColor: 'rgba(251,30,169,.45)', color: 'var(--text1)', textAlign: 'left', justifyContent: 'flex-start', cursor: 'pointer' }}>
            <span style={{ color: '#fb1ea9', fontSize: 16, width: 20, textAlign: 'center' }}>📜</span>
            <span style={{ flex: 1, fontWeight: 700 }}>View Rules</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  ANIMATED TITLE BACKDROP (auth / sign-up screen)
//  A layered, looping battle scene that replaces the still title.png:
//  a laser-clash centrepiece (two tethered shooters + a scaling burst),
//  idle-floating characters, rising embers, a pulsing bloom, impact flash
//  and vignette. Full spec in data/animated_screen/README.md; keyframes +
//  layer styling live in style.css (`.anim-*` / `@keyframes ab-*`). Art is
//  served from /data/animated_screen/layers2/. Purely cosmetic; sits behind
//  the auth panel and is pointer-events:none.
// ═══════════════════════════════════════════
const ANIM_LAYERS_DIR = window.PP_RETRO ? '/data/animated_screen/layers2-retro/' : '/data/animated_screen/layers2/';

// ★ TITELKULISSE VORGEBACKEN (Pixelart, Raster 3 px, Bayer-Mischdither, 256-Farben-Palette): `data/animated_screen/layers2/*.png` und `public/title.png` sind das Ergebnis von
// `python3 scripts/title-pixel/bake.py` (Originale: scripts/title-pixel/originals/). Zur Laufzeit wird NICHTS pixelisiert; die Bilder werden nur noch mit `image-rendering: pixelated`
// gezeichnet (Canvas: `imageSmoothingEnabled = false`) — jede Glaettung wuerde das Dither-Muster zu Mischfarben/Moire verwischen. Der Hintergrund ist schon 4,06 % ueberstreckt
// gebacken (1998x1125 = 666x375 Zellen), liegt also 1:1 statt per `inset: -2%`-Streckung (ungleiche Zellbreiten): bei 1920x1080 sind alle Zellen genau 3 px.
// Retro (layers2-retro) bleibt bei der alten Streckung (1920x1080, 4x-Zellen).
const ANIM_BG_INSET = window.PP_RETRO ? '-2%' : '-2.0833% -2.03125%';

// ── ZUSCHNITT DER KULISSEN-EBENEN (v1265, Al 22.9.: „der Login-Screen
// ruckelt") ─────────────────────────────────────────────────────────────
// Jede Figur liegt als eigenes 1920×1080-Bild vor, fast ganz transparent,
// und wurde bisher als VOLLBILD-Ebene (`inset: 0`) animiert. Zehn davon
// plus die Explosion bewegen sich staendig — der Compositor musste also
// in jedem Frame elf volle Bildschirmflaechen verrechnen, von denen je
// nur 1–38 % etwas zeigen. Ohne Grafikbeschleunigung (Als Opera zeigte
// im August „Software only") ist genau das der Hauptposten.
//
// Jetzt ist jede Ebene nur so gross wie ihr sichtbarer Inhalt (Rahmen
// unten, in Buehnenpixeln). Bild, Lage und Drehpunkt werden so
// umgerechnet, dass das Ergebnis PIXELGLEICH bleibt: `background-size`
// streckt das ganze Bild wieder auf Buehnengroesse, `background-position`
// schiebt den Ausschnitt an seinen Platz, `transform-origin` wird von
// Buehnen- in Rahmenprozent uebersetzt. Die Verzerrung auf Fenstern, die
// nicht 16:9 sind (`100% 100%`), bleibt ebenfalls erhalten.
//
// ★ Wer ein Ebenenbild austauscht, traegt hier den neuen Rahmen ein
// (Alpha-Huellkasten, z.B. `PIL.Image.open(f).split()[-1].getbbox()`).
// Fehlt ein Eintrag, faellt die Ebene auf das alte Vollbild zurueck —
// richtig, nur teurer.
const ANIM_SPRITE_RAHMEN = {
  'angel.png':      [0, 0, 788, 603],
  'blonde.png':     [92, 283, 689, 1080],
  'cat_bottom.png': [0, 428, 172, 536],
  'cat_mid.png':    [582, 215, 832, 373],
  'cat_top.png':    [353, 0, 544, 96],
  'explosion.png':  [609, 18, 1484, 806],
  'golem.png':      [1138, 74, 1920, 1080],
  'hammer.png':     [1135, 0, 1920, 577],
  'horned.png':     [1157, 390, 1920, 1080],
  'ninja.png':      [0, 303, 828, 1033],
  'rabbit.png':     [403, 479, 752, 803],
};
function AnimatedTitleBackdrop() {
  // Figuren, Explosionskern und Glut sind Pixelart-Leinwaende (app-fx-45.jsx, PpFx45Szene): vorher ~9 DOM-Ebenen mit CSS-Dauerlaeufen
  // (ab-floaty / ab-*Tether) und 46 Glut-Quadrate (ab-emberrise), die bei jedem Start zur Laufzeit gebacken wurden.
  const szene = { dir: ANIM_LAYERS_DIR, rahmen: ANIM_SPRITE_RAHMEN };
  return (
    <div className="anim-backdrop" aria-hidden="true">
      <div className="anim-shake">
        {/* 0 — background plate (overscanned so shake never reveals edges) */}
        <div style={{ position: 'absolute', inset: ANIM_BG_INSET, background: "url('" + ANIM_LAYERS_DIR + "background.png') center / 100% 100% no-repeat", imageRendering: 'pixelated' }} />
        {/* Impact flash + lightning FLASHES render BELOW the characters
            (screen-blended onto the background plate only) so they never light the
            laser beams baked into golem/rabbit. That keeps both beams at their
            constant baked colour — matching the central burst, which lives in the
            panel and gets no flash either — so the whole laser reads as one uniform
            piece. (The jagged bolts render ABOVE the characters — see below.) */}
        <div className="anim-lightning">
          <PpVerlauf className="anim-lflash anim-lflash-impact" retroBlend="screen" gradient="radial-gradient(circle at 46% 26%, rgba(189,220,239,.95), rgba(102,182,255,.35) 42%, transparent 72%)" />
          <PpVerlauf className="anim-lflash anim-lflash-ambient" retroBlend="screen" gradient="radial-gradient(circle at 62% 22%, rgba(179,216,249,.9), rgba(102,182,255,.3) 40%, transparent 70%)" />
        </div>
        <PpVerlauf className="anim-flash" retroBlend="screen" gradient="radial-gradient(circle at 56% 41%, #fff, rgba(255,251,210,.55) 30%, transparent 58%)" />
        {/* Vignette also renders BELOW the characters, for the same reason as the
            flash: it's a full-screen dark radial, and golem is pinned to the right
            edge where the vignette is darkest — so above the characters it would
            dim golem's beam while the central burst (in the panel, above the
            vignette) stays bright, breaking the seam. Below the characters it
            frames only the background and leaves every sprite at its true colour. */}
        <PpVerlauf className="anim-vignette" px={2} gradient="radial-gradient(circle at 50% 44%, transparent 48%, rgba(8,6,12,.2) 82%, rgba(8,6,12,.36) 100%)" />
        {/* 1 — hammer girl, 2 — Explosionskern. ★ v1266 (Al 22.9.: „das Login-Menue ist nicht schoen"): der Kern liegt in der Kulisse, nicht im
            Kasten (dort lag der gelb-rote Kern direkt hinter den Eingabefeldern und zwang jeden Text in Pixel-Umrisse); sichtbar bleibt er im Kunstfenster
            oben (hinter dem Logo) und seitlich um den Kasten herum. */}
        <PpFx45Szene ebenen={['hammer', 'explosion']} {...szene} />
        {/* 3 — central bloom */}
        <PpVerlauf className="anim-bloom" retroBlend="screen" gradient="radial-gradient(circle, rgba(255,241,150,.4), rgba(255,155,58,.12) 24%, transparent 46%)" />
        {/* 4 — Broghan (right shooter, an den rechten Rand gerueckt), 5 — Kyli (tree girl, nach unten), 6 — angel girl, 7 — blonde girl,
            8 — Jiggles (left shooter), 9 — Champion (swordsman, nach unten), 13 — rising embers (alles auf EINER Leinwand, von hinten nach vorn) */}
        <PpFx45Szene ebenen={['golem', 'horned', 'angel', 'blonde', 'rabbit', 'ninja']} glut {...szene} />
        {/* 10-12 — flying cats live in <AnimatedTitleCatsOverlay/> instead, so
            they render ABOVE the login panel (can't rise above it from inside
            this z-index:0 stacking context). */}
        {/* Lightning bolts render ABOVE the characters (in front of the cast) —
            they're thin jagged strikes, so unlike the full-screen flashes they
            don't wash the lasers. Kept inside the shake group, after every
            character, so they jolt in sync with the scene. */}
        <div className="anim-lightning">
          {/* Pixelart-Leinwand (app-fx-40.jsx): drei Zickzack-Blitze auf dem 3-px-Raster, Deckkraft per Dither */}
          <PpFx40Blitze />
        </div>
      </div>
    </div>
  );
}

// The flying cats, pulled OUT of the backdrop so they render ABOVE the login
// panel (they can't rise above it from inside the backdrop's z-index:0
// stacking context). Same independent floats + screen-shake as the main scene
// — in sync because both mount together. pointer-events:none so clicks still
// reach the form beneath.
function AnimatedTitleCatsOverlay() {
  // Drei Katzen auf EINER Pixelart-Leinwand (app-fx-45.jsx). cat_mid sass mit ihrem Bildmittelpunkt bei 37 % genau auf der linken Kante des
  // Login-Kastens und lag als Vordergrundebene darueber — seit dem groesseren Zoom (v466) zu dominant (Al: „muss weiter links platziert werden").
  // Der Versatz (KATZE_LINKS = 8 vw nach links, `wx` von cat_mid in PP_FX45_EBENEN) ist die einzige Stellschraube: groesser = weiter weg vom Kasten.
  return (
    <div className="anim-cats-front" aria-hidden="true">
      <div className="anim-shake">
        {/* ★ Ebenen-Feinschliff (Titelbild): die ausgestreckte Hand des Engelsmaedchens (links oben) und der blauhaarige Kopf samt Hammerstiel (rechts oben)
            ragen UEBER den Anmeldekasten. Dafuer liegt eine zweite Kopie derselben Ebene (gleiche Uhr, gleiche Schwebe → deckungsgleich) in diesem Vordergrund,
            nur im Ausschnitt (Rechteck in Buehnenprozent von 1920x1080; Ausschnitt-Raender schneiden nur Durchsichtiges oder das, was die Hintergrundkopie genauso zeigt).
            Engel: x 560–800, y 0–300 = der GANZE Fluegel samt Hand (Befund: bei y 132 war er an der Kastenkante sichtbar angeschnitten). Der Fluegel endet ueber dem Kasten bei y≈290; im Ausschnitt liegt keine andere Ebene, die im Hintergrund ueber dem Engel steht (Blonde beginnt dort erst bei y 381). Er deckt die Sprach-Flagge des Kastens optisch ab (Klicks gehen durch, `pointer-events: none`). Kopf: x 1140–1470, y 0–280, ab x 1345 nur bis y 280, links bis y 335 (Kopf, Haar, Hammer samt Stiel; der Stiel verlaesst den Kasten bei y≈250, der Laserstrahl bleibt ueber dem Koerper). */}
        <div className="anim-vorn-ausschnitt" style={{ clipPath: 'inset(0% 58.3333% 72.2222% 29.1667%)' }}>
          <PpFx45Szene ebenen={['angel']} dir={ANIM_LAYERS_DIR} rahmen={ANIM_SPRITE_RAHMEN} />
        </div>
        <div className="anim-vorn-ausschnitt" style={{ clipPath: 'polygon(59.375% 0%, 76.5625% 0%, 76.5625% 25.9259%, 70.0521% 25.9259%, 70.0521% 31.0185%, 59.375% 31.0185%)' }}>
          <PpFx45Szene ebenen={['hammer']} dir={ANIM_LAYERS_DIR} rahmen={ANIM_SPRITE_RAHMEN} />
        </div>
        <PpFx45Szene ebenen={['cat_top', 'cat_mid', 'cat_bottom']} dir={ANIM_LAYERS_DIR} rahmen={ANIM_SPRITE_RAHMEN} />
      </div>
    </div>
  );
}

// ═══ KULISSE FUER DEN TAP-BILDSCHIRM (Handy): ein einziges Canvas statt ~25 gestapelter, animierter DOM-Ebenen ═══
// Die DOM-Kulisse (AnimatedTitleBackdrop) legt 1920x1080-Ebenen mit Blend-Modi, Filtern und Dutzenden CSS-Animationen
// uebereinander; auf Handys ruckelte das im Hochformat deutlich. Hier werden dieselben Ebenen (data/animated_screen/layers2)
// einmal auf Handy-Groesse vorskaliert und pro Bild in EIN Canvas gezeichnet (mit der Bildwiederholrate des Geraets, Dithering-frei, ohne Blend-Modi):
// Schweben, Klammer-Rigs, Beben, Blitze, Glut und die langsame Kamerafahrt wie im Titelbildschirm. Laeuft nur, solange der
// Bildschirm sichtbar ist, und gibt die Bilder nach 5 s Unsichtbarkeit wieder frei.
function TapBackdropCanvas({ hostRef }) {
  const cvRef = useRef(null);
  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const DIR = ANIM_LAYERS_DIR, NAMES = ['background', 'hammer', 'explosion', 'golem', 'horned', 'angel', 'blonde', 'rabbit', 'ninja', 'cat_top', 'cat_mid', 'cat_bottom'];
    const FRAME = 1000 / 60;
    let imgs = null, loading = false, disposed = false, raf = 0, timer = 0, hiddenSince = 0, lastDraw = 0, W = 0, H = 0, S = 0, q = 1, ema = 0, frameGap = FRAME, lastAdapt = 0;
    const lerp = (a, b, u) => a + (b - a) * u;
    const kfLin = (pts, x) => { for (let i = 0; i + 1 < pts.length; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) { const u = (x - pts[i][0]) / ((pts[i + 1][0] - pts[i][0]) || 1); return lerp(pts[i][1], pts[i + 1][1], u); } return 0; };
    const KF_STRIKE = [[0, 0], [0.6, 0], [1, 1], [1.8, 0.12], [2.6, 0.85], [4, 0], [49.5, 0], [50, 1], [50.8, 0.18], [51.6, 0.8], [53, 0], [100, 0]];
    const KF_AMB = [[0, 0], [29.6, 0], [30, 0.9], [30.7, 0.12], [31.5, 0.72], [32.6, 0], [70.8, 0], [71.2, 0.68], [72.2, 0], [100, 0]];
    const KF_SHAKE = [[0, 0, 0], [1, -0.417, 0.463], [2, 0.365, -0.556], [3, -0.26, 0.37], [4, 0.156, -0.278], [6, 0, 0], [49, 0, 0], [50, 0.469, -0.556], [51, -0.417, 0.556], [52, 0.313, -0.37], [53, -0.208, 0.278], [54, 0.104, -0.185], [56, 0, 0]];
    const shakeAt = pc => { let v = [0, 0]; for (const k of KF_SHAKE) if (pc >= k[0]) v = [k[1] * 19.2, k[2] * 10.8]; return v; };
    const floaty = (tau, dur, delay) => { const c = (((tau - delay) / dur) % 1 + 1) % 1, u = c < 0.5 ? c * 2 : (1 - c) * 2; return u * u * (3 - 2 * u); };
    const rnd = (n) => { let a = 5000 + n * 7919; a = (a ^ 61) ^ (a >>> 16); a = (a + (a << 3)) | 0; a ^= a >>> 4; a = Math.imul(a, 0x27d4eb2d); a ^= a >>> 15; return (a >>> 0) / 4294967296; };
    const EMB = Array.from({ length: 46 }, (_, i) => ({ size: 2 + rnd(i * 6) * 5, dur: 7 + rnd(i * 6 + 1) * 9, delay: -rnd(i * 6 + 2) * 16, left: rnd(i * 6 + 3) * 1920, drift: (rnd(i * 6 + 4) * 2 - 1) * 50, col: ['#ffd066', '#e37435', '#fe5154', '#f9ecb3', '#ffffff'][Math.floor(rnd(i * 6 + 5) * 5)] }));
    const BOLTS = [[288, 173, 'S', [[52, 0], [40, 70], [62, 80], [38, 150], [60, 165], [34, 240], [58, 255], [30, 340], [50, 360], [42, 400]]], [1402, 154, 'S', [[48, 0], [62, 75], [38, 88], [60, 160], [36, 175], [58, 250], [34, 265], [56, 345], [40, 375], [50, 400]]], [1018, 154, 'A', [[50, 0], [58, 80], [40, 92], [60, 175], [38, 190], [56, 270], [36, 285], [52, 370], [46, 400]]]];
    const load = () => {
      if (loading || imgs || disposed) return; loading = true;
      Promise.all(NAMES.map(n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = DIR + n + '.png'; }))).then(list => {
        loading = false; if (disposed || list.some(x => !x)) return;
        // vorskalieren: Bildschirmmass der Buehne (S = Pixel je Buehnenpixel), spart jedem Bild das Herunterrechnen von 1920x1080
        const sc = Math.min(1, S); imgs = {};   // ★ W86u2: genau Bildschirmmass (1 : 1 auf die Kunstpixel-Leinwand), keine Zwischenverkleinerung
        list.forEach((im, i) => {
          const n = NAMES[i], rf = ANIM_SPRITE_RAHMEN[n + '.png'];
          // Figuren auf ihren sichtbaren Kasten zuschneiden (wie die DOM-Kulisse): nur dieser Teil wird pro Bild gezeichnet
          const bgv = n === 'background';   // Hintergrund: ganzes (ueberstrecktes) Bild, nicht auf die Buehne zugeschnitten
          const Z = window.PP_RETRO ? 4 : 3;   // Zellgroesse der Kulisse: Zuschnitt auf Zellgrenzen, damit die Vorskalierung keine Zelle zerschneidet
          const x0 = rf ? Math.max(0, Math.floor((rf[0] - 2) / Z) * Z) : 0, y0 = rf ? Math.max(0, Math.floor((rf[1] - 2) / Z) * Z) : 0,
            x1 = rf ? Math.min(1920, Math.ceil((rf[2] + 2) / Z) * Z) : (bgv ? im.naturalWidth : 1920), y1 = rf ? Math.min(1080, Math.ceil((rf[3] + 2) / Z) * Z) : (bgv ? im.naturalHeight : 1080);
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round((x1 - x0) * sc)); c.height = Math.max(1, Math.round((y1 - y0) * sc));
          const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);   // Vorskalieren per Naechster-Nachbar: die Bilder sind vorgebackene Pixelart (3-px-Zellen, ab Buehnenmass 1/3 trifft jede Zelle mind. einen Bildpunkt); Glaetten wuerde Dither zu Mischfarben verwischen
          imgs[n] = { c, x0, y0, w: x1 - x0, h: y1 - y0 };
        });
        imgs._sc = sc;
      });
    };
    // ★ W86u2 (Pixelart): die Kulisse wird in KUNSTPIXEL-Aufloesung gemalt (1 Canvas-Pixel = 2 CSS-px, per `image-rendering: pixelated` vergroessert):
    // keine Glaettung (`imageSmoothingEnabled = false`), Versatz nur in ganzen Pixeln, keine Drehung, Schein als Dither-Muster statt Radialverlauf
    // mit Alpha, Blitze als Pixellinien, Glut als Quadrate mit Dither-Ausblendung. (Vorher: weiche Verlaeufe, `globalAlpha`, gedrehte Ebenen.)
    const KP = 1;   // 1 Leinwandpixel = 1 CSS-px (auf 2x-Displays 2x2 Geraetepixel, scharf): bei 2 CSS-px waren die Motive zu grob
    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      W = Math.max(1, Math.round(w / KP * q)); H = Math.max(1, Math.round(h / KP * q)); cv.width = W; cv.height = H; S = Math.max(W / 1920, H / 1080);
      cv.style.imageRendering = 'pixelated';
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    };
    // Dither-Kachel (4x4) in Farbe `col`, Stufe 0..16 → CanvasPattern (gemerkt)
    const muster = (() => {
      const cache = new Map();
      return (g, col, stufe) => {
        const k = col + stufe; let m = cache.get(k); if (m) return m;
        const t = document.createElement('canvas'); t.width = 4; t.height = 4; const c = t.getContext('2d'); c.fillStyle = col;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (window.ppBayer(x, y) < stufe / 16) c.fillRect(x, y, 1, 1);
        m = g.createPattern(t, 'repeat'); cache.set(k, m); return m;
      };
    })();
    // Pixelkreis aus Zeilenbalken (kein Vektorrand): Muster `stufe` fuellt alle Pixel innerhalb `r`
    const scheibe = (g, cx, cy, r, mus) => {
      g.fillStyle = mus; cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
      for (let y = -r; y <= r; y++) { const hw = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - hw, cy + y, 2 * hw + 1, 1); }
    };
    const pixelLinie = (g, x0, y0, x1, y1, dick) => {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
      for (;;) { g.fillRect(x0 - (dick >> 1), y0 - (dick >> 1), dick, dick); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    };
    const draw = (now) => {
      if (!imgs) return; const g = cv.getContext('2d'), t = now / 1000, tau = t + 0.1, pc = (tau % 10) / 10 * 100, sc = imgs._sc, k = S / sc;
      g.imageSmoothingEnabled = false;
      // Kamera: 80 s Hin- und Rueckfahrt, leichter Zoom
      const ph = (t % 80) / 80, e = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2), zoom = 1;   // fester Zoom (★ W86u2: 1 — ein Zoom ≠ 1 vergroessert die Kunstpixel ungleichmaessig); ein sich aenderndes Mass wuerde jede Ebene in jedem Bild neu skalieren (Flimmern)
      const viewW = W / S, ramp = Math.max(0, (1920 - viewW / zoom) / 2 - 10), camX = lerp(ramp, -ramp, e), camY = lerp(-14, 14, e), sh = shakeAt(pc);
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#12101f'; g.fillRect(0, 0, W, H);
      // Versatz der ganzen Buehne nur in ganzen Pixeln
      g.setTransform(S * zoom, 0, 0, S * zoom, Math.round(W / 2 - 960 * S * zoom + camX * S * zoom + sh[0] * S * zoom), Math.round(H / 2 - 540 * S * zoom + camY * S * zoom + sh[1] * S * zoom));
      { const B = imgs.background; if (B.w > 1920) g.drawImage(B.c, -(B.w - 1920) / 2, -(B.h - 1080) / 2, B.w, B.h); else g.drawImage(B.c, -38.4, -21.6, 1996.8, 1123.2); }   // vorgebacken ueberstreckt (1998x1125) 1:1; Retro: alte 4-%-Streckung
      const aI = kfLin(KF_STRIKE, pc), aA = kfLin(KF_AMB, ((tau % 13) / 13) * 100);
      // Schein: fuenf Pixelringe, Dichte nach aussen abnehmend (Bayer-Dither) — Bildschirmpixel, daher ohne Buehnen-Transformation
      const glow = (cx, cy, R, a, col) => {
        if (a < 0.04) return; const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0);
        const px = m.a * cx + m.e, py = m.d * cy + m.f, pr = R * m.a, G = [0.9, 0.55, 0.3, 0.14, 0.05];
        for (let i = 4; i >= 0; i--) { const stufe = Math.round(Math.min(1, a * G[i]) * 16); if (stufe > 0) scheibe(g, px, py, pr * (i + 1) / 5, muster(g, col, stufe)); }
        g.setTransform(m);
      };
      glow(883, 281, 900, aI * 0.7, '#66b6ff'); glow(1190, 238, 900, aA * 0.6, '#66b6ff');
      if ((pc >= 1 && pc < 5) || (pc >= 50 && pc < 54)) glow(1075, 443, 700, pc < 5 ? 0.45 : 0.4, '#fffbd2');
      const fl2 = (dur, delay, mx, my, mr) => { const f = floaty(tau, dur, delay); return [mx * f, my * f, mr * f]; }, tp = floaty(tau, 4.8, 0);
      // Ebene: nur Versatz (ganze Bildschirmpixel), keine Drehung/Skalierung — die Schwebebewegung bleibt, die Neigung (+-4 Grad) entfaellt
      const lay = (name, ox, oy, tx, ty, rot, sca, wx, wy) => { g.save(); const m = g.getTransform(); const X = ox * 1920 + tx + (wx || 0), Y = oy * 1080 + ty + (wy || 0);
        g.setTransform(m.a, 0, 0, m.d, Math.round(m.a * X + m.e), Math.round(m.d * Y + m.f)); const I = imgs[name]; g.drawImage(I.c, I.x0 - ox * 1920, I.y0 - oy * 1080, I.w, I.h); g.restore(); };
      let a = fl2(4.2, -0.6, 9, -15, 2); lay('hammer', 0.72, 0.28, a[0], a[1], a[2], 1);
      lay('explosion', 0.52, 0.42, 0, 4 * tp, 0, 1);
      lay('golem', 0.5, 0.5, -9 * tp, 4 * tp, 0, 1, 111, 3);
      a = fl2(6, -2, -11, -15, 2.6); lay('horned', 0.8, 1, a[0], a[1], a[2], 1, 0, 161);
      a = fl2(5, 0, 0, -12, -1.4); lay('angel', 0.2, 0.3, a[0], a[1], a[2], 1);
      a = fl2(6.5, -1.5, 4, -9, 1); lay('blonde', 0.2, 0.5, a[0], a[1], a[2], 1);
      lay('rabbit', 0.5, 0.5, 9 * tp, 4 * tp, 0, 1);
      a = fl2(5.5, -2.5, 8, -14, -2); lay('ninja', 0.16, 0.8, a[0], a[1], a[2], 1, 0, 215);
      // Blitze: Pixellinien (Bresenham) in drei Lagen — aussen blau, Mitte hell, Kern weiss
      { const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0);
        for (const [bx, bw, kind, pts] of BOLTS) { const al = kind === 'S' ? aI : aA; if (al < 0.1) continue; const P = pts.map(([px, py]) => [m.a * (bx + px / 100 * bw) + m.e, m.d * (-21.6 + py / 400 * 670) + m.f]);
          for (const [col, dk] of al > 0.5 ? [['#66b6ff', 4], ['#bddcef', 2], ['#e5f5fa', 1]] : [['#66b6ff', 2], ['#e5f5fa', 1]]) { g.fillStyle = col; for (let i = 0; i + 1 < P.length; i++) pixelLinie(g, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], dk * 2); } }
        g.setTransform(m); }
      // Glut: Quadrate, Ausblenden per Dither-Muster statt Alpha
      { const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0);
        for (const em of EMB) { const c = (((tau - em.delay) / em.dur) % 1 + 1) % 1, y = 1080 + 14 - em.size + lerp(20, -1210, c), x = em.left + em.drift * c, op = c < 0.08 ? 0.95 * c / 0.08 : (c < 0.78 ? lerp(0.95, 0.7, (c - 0.08) / 0.7) : lerp(0.7, 0, (c - 0.78) / 0.22)); if (y < -12 || y > 1090 || op < 0.05) continue;
          const z = Math.max(2, Math.round(em.size * S * zoom)); g.fillStyle = muster(g, em.col, Math.max(1, Math.round(op * 16))); g.fillRect(Math.round(m.a * x + m.e), Math.round(m.d * y + m.f), z, z); }
        g.setTransform(m); }
      a = fl2(3.4, -0.5, 14, -9, 3); lay('cat_top', 0.23, 0.05, a[0], a[1], a[2], 1);
      a = fl2(2.9, -0.8, -11, 9, -3); lay('cat_mid', 0.37, 0.3, a[0], a[1], a[2], 1);
      a = fl2(3.0, -1.7, 16, -12, 4); lay('cat_bottom', 0.05, 0.48, a[0], a[1], a[2], 1);
    };
    // Sichtbarkeit OHNE Layout-Lesen: `host.offsetParent` erzwang bei jedem Abfragen (alle 500 ms, solange der Bildschirm verdeckt ist — also während des ganzen Spiels) einen
    // synchronen Neuaufbau des Layouts, 12–19 ms auf dem Brett (Messung 3.11.2026, Long-Task-Spitzen im Takt). Jetzt meldet ein IntersectionObserver die Sichtbarkeit asynchron;
    // `offsetParent` wird nur EINMAL beim Einhängen gelesen (Startwert) bzw. wenn es keinen Beobachter gibt.
    const hostA = hostRef && hostRef.current;
    let sichtbar = !!(hostA && hostA.offsetParent !== null), beobachter = null;
    if (hostA && typeof IntersectionObserver !== 'undefined') {
      beobachter = new IntersectionObserver((es) => { for (const e of es) sichtbar = e.isIntersecting; });
      beobachter.observe(hostA);
    }
    const visible = () => {
      if (document.hidden) return false;
      if (beobachter) return sichtbar;
      const host = hostRef && hostRef.current; return !!(host && host.offsetParent !== null);
    };
    const tick = (now) => {
      raf = 0;
      if (disposed) return;
      if (!visible()) {
        if (!hiddenSince) hiddenSince = now;
        if (imgs && now - hiddenSince > 5000) imgs = null;   // Speicher zurueckgeben
        timer = setTimeout(() => { timer = 0; raf = (window.ppTaktRaf || requestAnimationFrame)(tick); }, 500); return;
      }
      hiddenSince = 0; if (!imgs) { resize(); load(); }
      if (frameGap <= FRAME + 1 || now - lastDraw >= frameGap - 4) {
        lastDraw = now; const t0 = performance.now(); draw(now); const dt = performance.now() - t0; ema = ema ? ema * 0.9 + dt * 0.1 : dt;
        // Adaptive Qualitaet: ist ein Bild teurer als ein Drittel des Bildabstands, erst Aufloesung senken (bis 0,5x), dann auf 20/15 Bilder/s gehen
        if (now - lastAdapt > 1200 && ema > 7) { lastAdapt = now; ema = 0;
          if (q > 0.55) { q = Math.max(0.5, q - 0.25); imgs = null; resize(); }
          else if (frameGap < 30) frameGap = 1000 / 30; }
      }
      raf = (window.ppTaktRaf || requestAnimationFrame)(tick);      // ★ W86u2: 30 Hz im globalen Takt (Pixelart-Pipeline)
    };
    resize(); raf = (window.ppTaktRaf || requestAnimationFrame)(tick);
    const onResize = () => { resize(); if (imgs) { imgs = null; } };
    window.addEventListener('resize', onResize); window.addEventListener('orientationchange', onResize);
    return () => { disposed = true; if (beobachter) beobachter.disconnect(); if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer); window.removeEventListener('resize', onResize); window.removeEventListener('orientationchange', onResize); imgs = null; };
  }, []);
  return <canvas ref={cvRef} className="tap-backdrop-canvas" aria-hidden="true" />;
}
window.TapBackdropCanvas = TapBackdropCanvas;

window.AnimatedTitleBackdrop = AnimatedTitleBackdrop;
window.AnimatedTitleCatsOverlay = AnimatedTitleCatsOverlay;

function AuthScreen() {
  const { setUser } = useContext(AppContext);
  // mode: 'login' | 'signup' | 'verify' | 'forgot' | 'reset'
  // A guest clicking "Register now!" sets window._pendingAuthMode so we open
  // straight on the sign-up tab after their session is torn down.
  const [mode, setModeRaw] = useState(() => {
    const m = window._pendingAuthMode; window._pendingAuthMode = null;
    return (m === 'signup' || m === 'login') ? m : 'login';
  });
  const [identifier, setIdentifier] = useState(''); // login: username OR email
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pendingEmail, setPendingEmail] = useState(''); // email a code was sent to
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0); // resend throttle (seconds)
  const googleBtnRef = useRef(null);   // container Google renders its button into
  const googleInited = useRef(false);  // GIS initialize() is one-shot per page
  const googleRenderedIn = useRef(null); // in welchen Knoten schon gezeichnet wurde
  // Inside the Electron desktop shell the GIS popup can't postMessage its
  // credential back (the popup is ejected to the system browser), so the
  // desktop build uses a native OAuth flow exposed by the preload bridge.
  const isDesktop = !!(window.pixelPartiesDesktop && window.pixelPartiesDesktop.isDesktop);

  const setMode = (m) => { setModeRaw(m); setError(''); setInfo(''); };

  // Tick down the resend cooldown.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  const startCooldown = () => setCooldown(30);

  const run = async (fn) => {
    setLoading(true); setError('');
    try { await fn(); } catch (e) { setError(e.message || 'Something went wrong'); }
    setLoading(false);
  };

  const finishAuth = (data, isNew) => {
    window.AUTH_TOKEN = data.token;
    socket.emit('auth', data.token);
    if (isNew) window._isNewAccount = true;
    setUser(data.user);
  };

  // ── SCHNELLANMELDUNG UEBER DIE MERK-MARKE ─────────────────────────
  // Al: „wenn ich mich danach ausloge, soll der Button mich trotzdem
  //  sofort wieder in das alte Profil reinladen."
  //
  // Genau daran sind die Anlaeufe v459-v462 gescheitert, und zwar nicht
  // an Technik, sondern an meiner Annahme: ich hatte „Sitzung" und
  // „gemerktes Geraet" gleichgesetzt. Das Abmelden beendet eine
  // Sitzung — es soll aber nicht das Geraet vergessen. Deshalb gibt es
  // jetzt ZWEI Marken: `pp_token` (Sitzung, faellt beim Abmelden) und
  // `pp_remember` (Geraet, bleibt). Der Knopf tauscht die zweite gegen
  // eine frische Sitzung.
  const [merkKonto, setMerkKonto] = useState(null);    // username | null
  const [merkGeprueft, setMerkGeprueft] = useState(false);

  useEffect(() => {
    let abgebrochen = false;
    (async () => {
      const vorher = window.AUTH_TOKEN;
      window.AUTH_TOKEN = null;             // das Cookie soll antworten
      try {
        const data = await api('/auth/remember');
        if (!abgebrochen && data?.username) setMerkKonto(data.username);
      } catch (_) {
        /* Kein gemerktes Geraet — Normalfall beim ersten Besuch. */
      } finally {
        window.AUTH_TOKEN = vorher;
        if (!abgebrochen) setMerkGeprueft(true);
      }
    })();
    return () => { abgebrochen = true; };
  }, []);

  const schnellAnmelden = () => run(async () => {
    if (!merkKonto) return;
    const vorher = window.AUTH_TOKEN;
    window.AUTH_TOKEN = null;
    try {
      const data = await api('/auth/remember', { method: 'POST' });
      finishAuth(data, false);
    } catch (err) {
      window.AUTH_TOKEN = vorher;
      setMerkKonto(null);
      setError(`Quick sign-in failed: ${err?.message || 'unknown error'}`);
    }
  });

  const geraetVergessen = () => run(async () => {
    try { await api('/auth/remember', { method: 'DELETE' }); } catch (_) {}
    setMerkKonto(null);
  });

  const submitLogin = () => run(async () => {
    if (!identifier.trim() || !password) { setError('Fill in all fields'); return; }
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ identifier: identifier.trim(), password }) });
    finishAuth(data, false);
  });

  const submitSignup = () => run(async () => {
    if (!username.trim() || !email.trim() || !password) { setError('Fill in all fields'); return; }
    const data = await api('/auth/signup', { method: 'POST', body: JSON.stringify({ username: username.trim(), email: email.trim(), password }) });
    setPendingEmail(data.email); setCode(''); startCooldown(); setMode('verify');
  });

  const submitVerify = () => run(async () => {
    if (!code.trim()) { setError('Enter the code from your email'); return; }
    const data = await api('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email: pendingEmail, code: code.trim() }) });
    finishAuth(data, !!data.isNewAccount);
  });

  const resendSignup = () => run(async () => {
    await api('/auth/resend', { method: 'POST', body: JSON.stringify({ email: pendingEmail }) });
    setInfo('A new code has been sent.'); startCooldown();
  });

  const submitForgot = () => run(async () => {
    if (!email.trim()) { setError('Enter your email'); return; }
    await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: email.trim() }) });
    setPendingEmail(email.trim()); setCode(''); setNewPassword(''); startCooldown();
    setMode('reset'); setInfo('If that email is registered, a reset code is on its way.');
  });

  const resendForgot = () => run(async () => {
    await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: pendingEmail }) });
    setInfo('If that email is registered, a new code is on its way.'); startCooldown();
  });

  const submitReset = () => run(async () => {
    if (!code.trim() || !newPassword) { setError('Enter the code and a new password'); return; }
    await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email: pendingEmail, code: code.trim(), newPassword }) });
    setIdentifier(pendingEmail); setPassword(''); setMode('login'); setInfo('Password updated — you can log in now.');
  });

  // Gast-Sitzung: ein normales (fluechtiges) Konto — landet im Hauptmenue wie jedes andere. `isNew` loest Monia Bots Begruessung aus
  // (mit Hinweis auf das Tutorial und darauf, dass der Fortschritt beim Anmelden uebernommen wird).
  const submitGuest = () => run(async () => {
    const data = await api('/auth/guest', { method: 'POST' });
    finishAuth(data, true);
  });

  // Exchange a Google ID token for a session (sign-in or sign-up).
  const submitGoogle = (credential) => run(async () => {
    if (!credential) { setError('Google sign-in was cancelled.'); return; }
    const data = await api('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
    finishAuth(data, !!data.isNewAccount);
  });

  // Desktop build: run the native OAuth (PKCE) flow via the preload bridge and
  // hand its id_token to the same /auth/google endpoint the browser uses.
  const submitGoogleDesktop = () => run(async () => {
    const credential = await window.pixelPartiesDesktop.googleSignIn();
    if (!credential) { setError('Google sign-in was cancelled.'); return; }
    const data = await api('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
    finishAuth(data, !!data.isNewAccount);
  });

  // Load Google Identity Services and render its button (login/signup tabs only).
  // ── GOOGLE-KNOPF: FESTE SPRACHE, FESTE BESCHRIFTUNG, KEIN NEUBAU ──
  // Al 17.8., zwei Befunde in einem:
  //
  //  1) „Einer hat das Label ‚Ueber Google anmelden', der andere ‚Mit
  //     Google anmelden'. Beide sollen Englisch sein."
  //     Den Text zeichnet GOOGLE selbst und uebersetzt ihn nach der
  //     Browsersprache — daher Deutsch, und zwei Varianten, weil wir je
  //     nach Reiter `signup_with` oder `signin_with` anforderten.
  //     Jetzt `locale: 'en'` (feste Sprache) und in BEIDEN Reitern
  //     `signin_with`. ANMERKUNG: Google gibt die Formulierung vor;
  //     „Sign in with Google" ist die englische Fassung, ein woertliches
  //     „Log in with Google" bietet die Schnittstelle nicht an.
  //
  //  2) „Wenn ich zwischen Login und Signup hin und her springe,
  //     verzerrt sich die Hoehe der kompletten Menue-Box."
  //     Genau richtig beobachtet: der Effekt lief bei JEDEM Reiterwechsel,
  //     leerte den Container (`innerHTML = ''`) und liess Google neu
  //     zeichnen. Fuer einen Moment war die Stelle nur `minHeight: 44`
  //     hoch, danach wieder so hoch wie der personalisierte Knopf mit
  //     Als Konto — das ist der Sprung.
  //     Da der Text jetzt in beiden Reitern gleich ist, gibt es keinen
  //     Grund mehr, neu zu zeichnen. Neu gezeichnet wird nur noch, wenn
  //     der Container wirklich ein anderer ist (nach 'forgot' o.ae. kommt
  //     ein frischer Knoten aus dem Wiederaufbau).
  //
  // Im Desktop-Gehaeuse uebersprungen: dort steht der eigene Knopf.
  useEffect(() => {
    if (isDesktop) return;
    if (!window.GOOGLE_CLIENT_ID) return;
    if (mode !== 'login' && mode !== 'signup') return;
    let cancelled = false;
    const render = () => {
      const gid = window.google && window.google.accounts && window.google.accounts.id;
      if (cancelled || !gid || !googleBtnRef.current) return;
      if (!googleInited.current) {
        gid.initialize({
          client_id: window.GOOGLE_CLIENT_ID,
          callback: (resp) => submitGoogle(resp && resp.credential),
        });
        googleInited.current = true;
      }
      // Schon in DIESEM Knoten gezeichnet? Dann stehen lassen — jedes
      // Neuzeichnen kostet einen Hoehensprung.
      if (googleRenderedIn.current === googleBtnRef.current
        && googleBtnRef.current.childElementCount > 0) return;
      googleBtnRef.current.innerHTML = '';
      // Breite des Google-Knopfs: 280 auf dem Desktop; im Telefon-Layout
      // (zweispaltig, siehe `TELEFON QUER` in style.css) ist die rechte
      // Spalte schmaler, dort 250. Dieselbe Schwelle wie die Media Query.
      const kompakt = !!(window.matchMedia && window.matchMedia('(max-height: 600px)').matches);
      gid.renderButton(googleBtnRef.current, {
        theme: 'filled_black', size: 'large', shape: 'rectangular', width: kompakt ? 250 : 280,
        locale: 'en',
        text: 'signin_with',
      });
      googleRenderedIn.current = googleBtnRef.current;
    };
    if (window.google && window.google.accounts && window.google.accounts.id) { render(); return () => { cancelled = true; }; }
    let s = document.getElementById('gis-script');
    if (!s) {
      s = document.createElement('script');
      s.id = 'gis-script'; s.src = 'https://accounts.google.com/gsi/client';
      s.async = true; s.defer = true;
      document.head.appendChild(s);
    }
    s.addEventListener('load', render);
    return () => { cancelled = true; s.removeEventListener('load', render); };
  }, [mode]);

  // ── AUFBAU DES FORMULARS (v835, Mobile-Layout) ──────────────────────
  // Alles Sichtbare traegt jetzt eine Klasse und KEINE Layout-Inline-Styles
  // mehr: `auth-header` (Logo + Untertitel), `auth-form` mit den beiden
  // Spalten `auth-form-main` (Reiter, Eingaben, Hauptknopf) und
  // `auth-form-alt` (Google, Gast). Auf dem Desktop legt style.css beides
  // untereinander — pixelgleich mit vorher. Auf flachen Bildschirmen
  // (Telefon quer, `@media (max-height: 600px)`) stellt style.css die
  // beiden Spalten NEBENEINANDER; das ist der ganze Trick, damit das
  // Formular ohne Scrollen in 360-390 Pixel Hoehe passt. Layout gehoert
  // in die CSS-Datei, nicht hierher — sonst ist es per Media Query nicht
  // erreichbar.
  const Header = (
    <div className="auth-header">
      <LangFlag />
      {/* ★ W86u2 (Pixelart): die Glut hinter dem Logo als Dither-Pixelbild statt Radialverlauf mit Alpha (Ebene hinter dem Inhalt, `.auth-header` ist ein Stapelkontext) */}
      <PpVerlauf className="auth-header-glut" px={4} gradient="radial-gradient(ellipse 46% 58% at 50% 46%, rgba(251,200,106,.5), rgba(227,116,53,.2) 38%, rgba(240,50,50,.06) 64%, transparent 92%)"
        style={{ position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none' }} />
      {/* Same wordmark logo as the main menu (data/logo.png), tinted + haloed
          with drifting particles. Scoped .auth-logo just fits it to the panel
          width (the menu sizes it for a full-width header). */}
      <div className="pp-logo-stack auth-logo">
        <LogoParticles />
        <PpLogoBild />
      </div>
      <div className="orbit-font auth-subtitle">
        TRADING CARD GAME
      </div>
    </div>
  );

  const Msgs = (
    <>
      {error && <div className="auth-msg auth-err">{error}</div>}
      {info && <div className="auth-msg auth-ok">{info}</div>}
    </>
  );

  const codeField = (
    <input data-pp-tastatur="an" className="input auth-code" inputMode="numeric" autoComplete="one-time-code"
      placeholder="6-digit code" maxLength={6} value={code} autoFocus
      onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
      onKeyDown={e => e.key === 'Enter' && (mode === 'verify' ? submitVerify() : submitReset())} />
  );

  let body;
  if (mode === 'login' || mode === 'signup') {
    body = (
      <>
        {/* ★★ v1264 (Al 22.9.): „Der ‚Try as Guest'-Button sollte
            hochwandern und deutlich prominenter sein, um potentielle neue
            Spieler direkt dorthin zu fuehren." Er steht jetzt als ERSTES
            unter dem Logo, ueber die volle Breite, mit Lotsen-Schein und
            Foil-Glanz (`pp-lotse` + `LotsenGlanz`, dieselbe Hervorhebung
            wie der Tutorial Raccoon danach im Gastmodus — der Weg ist
            durchgehend markiert). Anmelden/Registrieren folgt darunter. */}
        <div className="auth-gast">
          <button className="btn btn-big pp-lotse auth-gast-btn" onClick={submitGuest} disabled={loading}>
            <LotsenGlanz />
            <span className="auth-gast-titel">▶ PLAY AS GUEST</span>
          </button>
          <div className="auth-fine auth-gast-hinweis">No account needed — sign up later and keep everything you unlock.</div>
        </div>
        <div className="auth-or auth-or--konto">or</div>
        {/* Reiterbalken VOR dem Formular ueber die volle Kastenbreite
            (v836, Als Rueckmeldung: im Telefon-Layout sass er in der linken
            Spalte und damit nicht mehr mittig unter dem Logo). marginBottom
            20 wie urspruenglich, in style.css. */}
        <div className="tab-bar auth-tabs">
          <div className={'tab' + (mode === 'login' ? ' active' : '')} onClick={() => setMode('login')}>LOG IN</div>
          <div className={'tab' + (mode === 'signup' ? ' active' : '')} onClick={() => setMode('signup')}>SIGN UP</div>
        </div>
      <div className="auth-form">
        <div className="auth-form-main">
          {mode === 'login' ? (
            <>
              <input data-pp-tastatur="an" className="input" placeholder="Username or Email" value={identifier} autoComplete="username"
                onChange={e => setIdentifier(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitLogin()} />
            </>
          ) : (
            <>
              <input data-pp-tastatur="an" className="input" placeholder="Username" value={username} autoComplete="username" maxLength={10}
                onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitSignup()} />
              {/* v1266: der Hinweis auf den Bestaetigungscode steht im
                  Platzhalter (vorher eine eigene, zweizeilige Fusszeile);
                  der naechste Schritt sagt ohnehin, wohin der Code ging. */}
              <input data-pp-tastatur="an" className="input" type="email" placeholder="Email — we'll send you a code" value={email} autoComplete="email"
                onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitSignup()} />
            </>
          )}
          <PasswordInput value={password} onChange={setPassword} placeholder="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            onEnter={mode === 'login' ? submitLogin : submitSignup} />
          {/* ★ v1266: GLEICHE HOEHE DURCH BAUART. Anmelden hat ein Feld
              weniger als Registrieren; die fehlende Zeile belegt jetzt der
              Passwort-Link, rechtsbuendig unter dem Passwort — dort, wo man
              ihn sucht. Die Zeile ist so hoch wie ein Eingabefeld, weil
              darin ein unsichtbares steht (Begruendung vom 17.8.: keine
              feste Pixelzahl, `.input` ergibt sich aus Schrift und
              Innenabstand). Damit entfallen der Hoehenausgleich am
              Kastenende und die Fusszeile — beide Reiter sind gleich hoch,
              ohne leere Flaeche. */}
          {mode === 'login' && (
            <div className="auth-zeile-hilfe">
              <input className="input" aria-hidden="true" tabIndex={-1} readOnly value="" onChange={() => {}} />
              <span className="auth-link" onClick={() => { setEmail(identifier.includes('@') ? identifier : ''); setMode('forgot'); }}>
                Forgot your password?
              </span>
            </div>
          )}
          {Msgs}
          <button className="btn btn-big" onClick={mode === 'login' ? submitLogin : submitSignup} disabled={loading}>
            {loading ? '...' : mode === 'login' ? 'LOG IN' : 'SIGN UP'}
          </button>
        </div>
        <div className="auth-form-alt">
          {window.GOOGLE_CLIENT_ID && (
            <>
              <div className="auth-or">or</div>
              {isDesktop ? (
                <div style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }}>
                  <button
                    type="button"
                    className="google-btn google-btn--prominent"
                    onClick={submitGoogleDesktop}
                    disabled={loading}
                  >
                    <GoogleGSprite />
                    {/* Wortgleich mit dem Knopf, den Google zeichnet — sonst
                        stehen im Desktop-Gehaeuse und im Browser zwei
                        verschiedene Beschriftungen. */}
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }}>
                  {/* Google zeichnet seinen Knopf in einen iframe — dessen
                      Inneres laesst sich nicht gestalten. Eckig (shape
                      'rectangular') und in einen Pixelrahmen gefasst passt
                      er trotzdem zu den anderen Knoepfen. */}
                  <div ref={googleBtnRef} className="google-pixelrahmen" />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      </>
    );
  } else if (mode === 'verify') {
    body = (
      <div className="auth-form auth-form--single">
        <div className="auth-step-title">Check your email</div>
        <div className="auth-fine">We sent a 6-digit code to <b>{pendingEmail}</b>. Enter it below to finish creating your account.</div>
        {codeField}
        {Msgs}
        <button className="btn btn-big" onClick={submitVerify} disabled={loading}>{loading ? '...' : 'VERIFY'}</button>
        <div className="auth-row">
          <span className="auth-link" onClick={() => setMode('signup')}>← Back</span>
          <span className={'auth-link' + (cooldown > 0 || loading ? ' disabled' : '')}
            onClick={() => cooldown <= 0 && !loading && resendSignup()}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </span>
        </div>
      </div>
    );
  } else if (mode === 'forgot') {
    body = (
      <div className="auth-form auth-form--single">
        <div className="auth-step-title">Reset your password</div>
        <div className="auth-fine">Enter your account email and we'll send you a reset code.</div>
        <input data-pp-tastatur="an" className="input" type="email" placeholder="Email" value={email} autoFocus autoComplete="email"
          onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitForgot()} />
        {Msgs}
        <button className="btn btn-big" onClick={submitForgot} disabled={loading}>{loading ? '...' : 'SEND CODE'}</button>
        <div className="auth-row">
          <span className="auth-link" onClick={() => setMode('login')}>← Back to log in</span>
        </div>
      </div>
    );
  } else if (mode === 'reset') {
    body = (
      <div className="auth-form auth-form--single">
        <div className="auth-step-title">Enter your reset code</div>
        <div className="auth-fine">If <b>{pendingEmail}</b> is registered, a code is on its way. Enter it with your new password.</div>
        {codeField}
        <PasswordInput value={newPassword} onChange={setNewPassword} placeholder="New password"
          autoComplete="new-password" onEnter={submitReset} />
        {Msgs}
        <button className="btn btn-big" onClick={submitReset} disabled={loading}>{loading ? '...' : 'SET NEW PASSWORD'}</button>
        <div className="auth-row">
          <span className="auth-link" onClick={() => setMode('login')}>← Back to log in</span>
          <span className={'auth-link' + (cooldown > 0 || loading ? ' disabled' : '')}
            onClick={() => cooldown <= 0 && !loading && resendForgot()}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-center auth-screen">
      <AnimatedTitleBackdrop />
      {/* ── ABLAGE OBEN RECHTS, nach dem Vorbild des Hauptmenues ──────
          Gleiche Bauform wie dort: eine Spalte, `alignItems: stretch`,
          gleicher Abstand, Discord ganz unten. Reihenfolge nach Als
          Vorgabe (17.8.): Login, darunter Lautstaerke, darunter
          Discord. Vorher stand der Regler allein oben links — falsch
          platziert, weil das Hauptmenue alles rechts sammelt. */}
      <div className="auth-corner">
        {/* EINE ZEILE aus Knopf + Regler — exakt die Zeile, die im
            Hauptmenue LOGOUT und den Regler traegt (gleiche Flex-Werte,
            gleicher Abstand, gleiche Knopfmasse). Darunter Discord als
            `block`, wie dort. Die Masse stehen seit v835 in style.css
            (`.auth-corner`), damit das Telefon-Layout sie umstellen kann. */}
        <div className="auth-corner-row">
          <button
            className="btn menu-logout-btn"
            style={{ padding: '7px 22px', fontSize: 13, opacity: merkKonto ? 1 : 0.45 }}
            onClick={schnellAnmelden}
            disabled={!merkKonto || !merkGeprueft || loading}
            title={merkKonto
              ? `Sign back in as ${merkKonto} (right-click to forget this device)`
              : 'No remembered account on this device'}
            onContextMenu={(e) => { e.preventDefault(); if (merkKonto) geraetVergessen(); }}
          >
            {merkKonto ? `LOGIN · ${merkKonto}` : 'LOGIN'}
          </button>
          <VolumeControl />
        </div>
        <DiscordButton block />
        {/* Desktop-Client (Electron): Ende-Knopf, beendet das Programm. Im Browser gibt es ihn nicht (Tab schliessen genuegt). */}
        {window.pixelPartiesDesktop && typeof window.pixelPartiesDesktop.quit === 'function' && (
          <button className="btn menu-logout-btn auth-quit-btn" style={{ padding: '7px 22px', fontSize: 13 }}
            onClick={() => window.pixelPartiesDesktop.quit()} title="Close Pixel Parties">
            EXIT GAME
          </button>
        )}
      </div>
      {/* Shake wrapper: jolts the panel in sync with the backdrop's ab-shake
          (same 10s clock). Kept separate from the panel so its .animate-in
          entrance transform isn't clobbered by the shake transform. */}
      <div className="auth-panel-shake" style={{ position: 'relative', zIndex: 2 }}>
        {/* ★ v1266: der Kasten als KARTE — oben ein Kunstfenster (Logo vor
            dem Explosionskern der Kulisse, `.auth-header`), darunter ein
            deckender Textkasten mit dem Formular (`.auth-rumpf`). Rahmen
            und Eck-Zier wie die Menuekaesten (`pp-eckzier`). */}
        <div className="panel animate-in auth-panel pp-eckzier">
          <div className="auth-panel-content">
            {Header}
            <div className="auth-rumpf">
              {body}
            </div>
          </div>
        </div>
      </div>
      {/* Flying cats — rendered last so they float ABOVE the login panel. */}
      <AnimatedTitleCatsOverlay />
    </div>
  );
}

// ═══════════════════════════════════════════
//  MENU CARD BACKGROUND
//  A slow, seamlessly-looping wall of random card art that scrolls
//  bottom→top behind the main menu. 10 cards per row fill the width;
//  no two identical cards ever sit adjacent (incl. diagonally, and
//  across the loop seam). Purely cosmetic — pointer-events disabled
//  and layered beneath the menu content.
// ═══════════════════════════════════════════
const MENU_BG_COLS = 10;
const MENU_BG_CARD_ASPECT = 1050 / 750; // card art is 750×1050

// ── Tages-Pool der Kartenwand (Performance) ──
// Die Wand zeigte bei JEDEM Besuch ~70 neu gewuerfelte Karten aus allen ~1.190. Jede davon musste im Browser gezeichnet werden
// (~40-60 ms je Karte, auf dem Handy ein Vielfaches) und war nie im dauerhaften Cache (card-image-shim.js), weil sie beim
// naechsten Besuch eine andere war — gemessen ~70 Zeichenauftraege je F5, die obendrein die Karten des Deck-Editors aufhielten.
// Jetzt stammt die Wand aus einem Pool von MENU_BG_POOL Karten, der fuer den ganzen Tag gleich ist (Datum als Startwert):
// nach dem ersten Besuch des Tages kommt sie aus dem Cache. Die ANORDNUNG wird weiter bei jedem Besuch gewuerfelt, und der
// Pool wechselt taeglich — die Wand bleibt abwechslungsreich, kostet aber nichts.
const MENU_BG_POOL = 90;
function menuBgRng(seed) {                                // mulberry32
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function menuBgPoolUrls(urls) {
  const d = new Date(), rnd = menuBgRng(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  const a = [...urls].sort();                              // gleiche Ausgangsreihenfolge, egal wie die Karten geladen wurden
  for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a.slice(0, Math.min(MENU_BG_POOL, a.length));
}

// Pick a random url not in `forbidden` (a Set). With ~700 cards and a
// forbidden set of ≤8 neighbours, rejection sampling converges instantly.
function menuBgPick(urls, forbidden) {
  let u, tries = 0;
  do { u = urls[(Math.random() * urls.length) | 0]; tries++; }
  while (forbidden.has(u) && tries < 60);
  return u;
}

// Build a `rows × MENU_BG_COLS` grid of image urls where no cell equals
// any of its 8 neighbours. Row 0 is also checked against the last row so
// the tile can be stacked on itself for a seamless vertical loop.
function buildMenuBgGrid(urls, rows) {
  const cols = MENU_BG_COLS;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      const forbidden = new Set();
      if (c > 0) forbidden.add(grid[r][c - 1]);               // left
      if (r > 0) {                                            // row above
        forbidden.add(grid[r - 1][c]);
        if (c > 0) forbidden.add(grid[r - 1][c - 1]);
        if (c < cols - 1) forbidden.add(grid[r - 1][c + 1]);
      }
      grid[r][c] = menuBgPick(urls, forbidden);
    }
  }
  // Seam fix-up: make row 0 valid against the last row (which becomes its
  // upper neighbour when the tile repeats), plus its own settled neighbours.
  if (rows >= 2) {
    const last = grid[rows - 1];
    for (let c = 0; c < cols; c++) {
      const forbidden = new Set();
      if (c > 0) forbidden.add(grid[0][c - 1]);
      if (c < cols - 1) forbidden.add(grid[0][c + 1]);
      forbidden.add(grid[1][c]);
      if (c > 0) forbidden.add(grid[1][c - 1]);
      if (c < cols - 1) forbidden.add(grid[1][c + 1]);
      forbidden.add(last[c]);
      if (c > 0) forbidden.add(last[c - 1]);
      if (c < cols - 1) forbidden.add(last[c + 1]);
      if (forbidden.has(grid[0][c])) grid[0][c] = menuBgPick(urls, forbidden);
    }
  }
  return grid;
}

// AVAILABLE_MAP values are bare filenames (e.g. "Archer.png"); turn them
// into the served image urls under /cards/.
function menuBgUrls() {
  return Object.values(window.AVAILABLE_MAP || {})
    .map(f => '/cards/' + encodeURIComponent(f));
}

function MenuCardBackground() {
  const rootRef = useRef(null);
  const [urls, setUrls] = useState(menuBgUrls);
  const [rows, setRows] = useState(0);

  // Card images load asynchronously; if AVAILABLE_MAP isn't populated yet,
  // poll briefly until it is.
  useEffect(() => {
    if (urls.length) return;
    let alive = true;
    const t = setInterval(() => {
      const v = menuBgUrls();
      if (v.length && alive) { setUrls(v); clearInterval(t); }
    }, 250);
    return () => { alive = false; clearInterval(t); };
  }, [urls.length]);

  // Decide how many rows one tile needs so a single copy always covers the
  // viewport (the scroller stacks two copies for a seamless loop). Recompute
  // on resize, but only grow — never reshuffle the wall on minor changes.
  useEffect(() => {
    const compute = () => {
      const w = (rootRef.current && rootRef.current.clientWidth) || window.innerWidth;
      const h = (rootRef.current && rootRef.current.clientHeight) || window.innerHeight;
      const cellH = (w / MENU_BG_COLS) * MENU_BG_CARD_ASPECT;
      const needed = Math.max(5, Math.ceil(h / cellH) + 2);
      setRows(prev => (needed > prev ? needed : prev));
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  const grid = useMemo(
    () => (urls.length && rows ? buildMenuBgGrid(menuBgPoolUrls(urls), rows) : null),
    [urls, rows]
  );

  if (!grid) return <div ref={rootRef} className="menu-card-bg" aria-hidden="true" />;

  // Constant scroll speed: ~5s per row regardless of tile height.
  const duration = rows * 5;
  // ★ W86u2 (Pixelart): die Kartenwand laeuft in 2-px-Schritten (steps) statt stufenlos — eine stufenlose Verschiebung malt jedes Bild auf
  // Zwischenpixeln (Mischfarben); ausserdem backt die Pipeline Animationen > 8 s nicht. Schrittzahl = Kachelhoehe / 2 px.
  const ppWandSchritte = (el) => {
    if (!el || window.PP_RETRO) return;
    const h = el.offsetHeight / 2;
    if (h > 8) el.style.animationTimingFunction = 'steps(' + Math.max(2, Math.round(h / 2)) + ', end)';
  };
  const tile = (
    <div className="menu-card-bg-tile">
      {grid.map((row, r) =>
        row.map((src, c) => (
          <div className="menu-card-bg-cell" key={r + '-' + c}>
            <img src={src} alt="" draggable="false" decoding="async" data-card-low="1" />
          </div>
        ))
      )}
    </div>
  );

  return (
    <div ref={rootRef} className="menu-card-bg" aria-hidden="true">
      <div className="menu-card-bg-scroller" ref={ppWandSchritte} style={{ animationDuration: duration + 's' }}>
        {tile}
        {tile}
      </div>
      {/* ★ 2.11. (Al: Dither auf der Wand zu stark): im Pixel-Modus KEIN Dither-Schleier mehr — abgedunkelt wird ueber die Bilder (`filter` in .menu-card-bg-cell img); der Schleier bleibt nur im Retro-Modus */}
      {window.PP_RETRO && <PpVerlauf className="menu-card-bg-veil" px={4} retroGradient="radial-gradient(ellipse at center, rgba(8,6,12,.58) 0%, rgba(8,6,12,.78) 70%, rgba(8,6,12,.9) 100%)" gradient="radial-gradient(ellipse at center, rgba(8,6,12,.58) 0%, rgba(8,6,12,.78) 70%, rgba(8,6,12,.9) 100%)" />}
    </div>
  );
}

// ═══════════════════════════════════════════
//  MENU HUB SIDE PANELS
//  Frosted panels flanking the menu on wide screens: a live leaderboard
//  on the left, the player's snapshot (record / top heroes / active deck)
//  on the right. Hidden below 1100px so they never crowd the menu.
// ═══════════════════════════════════════════

// Small standalone card thumbnail (no tooltip/drag machinery — just art).
function MenuCardThumb({ name, skin, w = 42, onClick }) {
  const url = name && cardImageUrl(name, skin ? { [name]: skin } : null);
  const style = {
    width: w, height: Math.round(w * MENU_BG_CARD_ASPECT), borderRadius: 5,
    objectFit: 'cover', display: 'block', flexShrink: 0,
    border: '1px solid rgba(255,255,255,.12)',
    cursor: onClick ? 'pointer' : 'default',
  };
  if (!url) {
    return (
      <div style={{ ...style, background: 'rgba(255,255,255,.05)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: 8, color: 'var(--text2)',
        textAlign: 'center', padding: 2 }} onClick={onClick}>{name || '?'}</div>
    );
  }
  return <img src={url} alt="" draggable="false" style={style} onClick={onClick} title={name} />;
}

// ── Left: live leaderboard ──
function MenuLeaderboardPanel({ top, height }) {
  const { user, setScreen } = useContext(AppContext);
  const [players, setPlayers] = useState(null);
  const [live, setLive] = useState(null);
  // Der Kasten teilt sich zwei Ansichten: Top Players und Who's Online (social.js / app-social.jsx).
  const [tab, setTab] = useState('online');
  useSocial();
  const counts = socialTabCounts(user.id, true);   // Hauptmenue: man selbst zaehlt und steht in der Liste

  useEffect(() => {
    let alive = true;
    api('/leaderboard').then(d => { if (alive) setPlayers(d.players || []); }).catch(() => { if (alive) setPlayers([]); });
    const pollLive = () => api('/stats/live').then(d => { if (alive) setLive(d); }).catch(() => {});
    pollLive();
    const t = setInterval(pollLive, 20000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const style = {};
  if (top != null) style.top = top;
  if (height != null) style.height = height;

  return (
    <aside className="menu-side menu-side-left" style={style}>
      <div className="menu-side-panel ornate-frame">
        <div className="menu-side-live">
          <span className="menu-live-dot" />
          {live
            ? <span>{live.playersOnline} online · {live.gamesLive} game{live.gamesLive === 1 ? '' : 's'} live</span>
            : <span style={{ color: 'var(--text2)' }}>connecting…</span>}
        </div>
        <div className="menu-side-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'online'} className={'menu-side-tab' + (tab === 'online' ? ' active' : '')}
                  onClick={() => setTab('online')}>
            <span className="social-lamp social-lamp--online social-tab-lamp" />ONLINE
            <span className="menu-side-tab-count">({counts.online})</span>
            {counts.unread > 0 && <span className="social-badge">{counts.unread > 99 ? '99+' : counts.unread}</span>}
          </button>
          <button role="tab" aria-selected={tab === 'top'} className={'menu-side-tab' + (tab === 'top' ? ' active' : '')}
                  onClick={() => setTab('top')}>
            <PixelIcon name="pokal" className="menu-side-title-icon" />TOP PLAYERS
          </button>
        </div>
        {tab === 'online' ? (
          <div className="menu-side-scroll">
            <WhosOnlineList meId={user.id} selfRow={{ name: user.username, color: user.color }} onOpen={socialOpenChat}
                            onSpectate={(info) => { window._ppPendingSpectate = info; setScreen('play'); }} />
          </div>
        ) : (
        <div className="menu-side-scroll">
          {players === null ? (
            <div className="menu-side-empty">Loading…</div>
          ) : players.length === 0 ? (
            <div className="menu-side-empty">No ranked players yet.</div>
          ) : (
            <ol className="menu-lb-list">
              {players.map(p => (
                // v1289: Klick/Enter oeffnet das Spielerprofil (app-player-profile.jsx).
                <li key={p.rank} {...playerProfileTriggerProps(p)}
                    className={'menu-lb-row ppf-trigger'
                    + (p.rank <= 3 ? ' menu-lb-medal rank-' + p.rank : '')
                    + (p.username === user.username ? ' is-me' : '')}>
                  <span className={'menu-lb-rank' + (p.rank <= 3 ? ' top' : '')}>{p.rank}</span>
                  <span className="menu-lb-name" style={{ color: p.color || 'var(--accent)', '--pp-umriss': ppUmrissFarbe(p.color || '#66b6ff') }}>{p.username}</span>
                  <span className="menu-lb-elo">{p.elo}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        )}
      </div>
      <SocialChatWindow meId={user.id} />
    </aside>
  );
}

// ── Right: the player's own snapshot ──
function MenuPlayerPanel({ top, height }) {
  const { user, setScreen, setUser, notify } = useContext(AppContext);
  const [decks, setDecks] = useState(null); // null=loading, []=none  (self-made)
  const [samples, setSamples] = useState([]); // prebuilt (starter / owned structure) decks
  const [settingId, setSettingId] = useState(null); // deck id currently being set

  useEffect(() => {
    let alive = true;
    api('/profile/deck-stats').then(d => { if (alive) setDecks(d.decks || []); }).catch(() => { if (alive) setDecks([]); });
    api('/sample-decks/owned').then(d => { if (alive) setSamples(d.decks || []); }).catch(() => { if (alive) setSamples([]); });
    return () => { alive = false; };
  }, []);

  // Prebuilt (sample) decks are surfaced and selected exactly like self-made
  // ones. Their rep card comes from the cover (or a hero), legality from the
  // shared checker, and "active" from the user's pinned sample-deck id.
  const sampleRep = (d) => d.coverCard || (d.heroes || []).find(h => h && h.hero)?.hero || (d.mainDeck || [])[0] || null;
  const pinnedSampleId = user?.defaultSampleDeckId || null;
  const personalList = (decks || []).map(d => ({
    id: d.id, name: d.name, legal: d.legal, repCard: d.repCard, repSkin: d.repSkin,
    isSample: false, isActive: !!d.isDefault,
  }));
  const sampleList = samples.map(d => ({
    id: d.id, name: d.name, legal: isDeckLegal(d).legal, repCard: sampleRep(d), repSkin: null,
    isSample: true, isActive: d.id === pinnedSampleId,
  }));
  const allDecks = decks === null ? null : [...personalList, ...sampleList];
  // Active deck is derived from the combined list, so it updates the moment
  // the player picks a different one below.
  const activeDeck = allDecks ? allDecks.find(d => d.isActive) : undefined;

  // Click a deck → make it the current (default) deck. Illegal decks can never
  // be set active. Self-made and prebuilt decks pin via their own endpoints,
  // but the server keeps the two "default" kinds mutually exclusive.
  const selectDeck = async (deck) => {
    if (deck.isActive || settingId) return;
    if (!deck.legal) {
      notify && notify('"' + deck.name + '" is incomplete — finish it in the deck builder before setting it active', 'error');
      return;
    }
    setSettingId(deck.id);
    try {
      if (deck.isSample) {
        await api('/decks/set-default-sample', { method: 'POST', body: JSON.stringify({ sampleDeckId: deck.id }) });
        setDecks(list => (list || []).map(d => ({ ...d, isDefault: false })));
        setUser(u => u ? { ...u, defaultSampleDeckId: deck.id } : u);
      } else {
        await api('/decks/' + deck.id + '/set-default', { method: 'POST' });
        setDecks(list => (list || []).map(d => ({ ...d, isDefault: d.id === deck.id })));
        setUser(u => u ? { ...u, defaultSampleDeckId: null } : u);
      }
      notify && notify(deck.name + ' is now your active deck', 'success');
    } catch (e) {
      notify && notify(e.message || 'Failed to set active deck', 'error');
    }
    setSettingId(null);
  };

  const wins = user.wins || 0, losses = user.losses || 0;
  const total = wins + losses;
  const winRate = total ? Math.round((wins / total) * 100) : 0;

  const style = {};
  if (top != null) style.top = top;
  if (height != null) style.height = height;

  return (
    <aside className="menu-side menu-side-right" style={style}>
      <div className="menu-side-panel ornate-frame">
        <h3 className="menu-side-title"><PixelIcon name="schwerter" className="menu-side-title-icon" />YOUR RECORD</h3>
        <div className="menu-record">
          <div className="menu-record-cell is-win"><b style={{ color: 'var(--success)' }}>{wins}</b><span>WINS</span></div>
          <div className="menu-record-cell is-loss"><b style={{ color: 'var(--danger)' }}>{losses}</b><span>LOSSES</span></div>
          <div className="menu-record-cell is-rate"><b style={{ color: 'var(--player-color, var(--accent))' }}>{winRate}%</b><span>WIN RATE</span></div>
        </div>

        <h3 className="menu-side-title"><PixelIcon name="stern" className="menu-side-title-icon" />ACTIVE DECK</h3>
        {allDecks === null ? (
          <div className="menu-side-empty">Loading…</div>
        ) : !activeDeck ? (
          <button className="menu-side-empty menu-side-link" onClick={() => setScreen('deckbuilder')}>
            No active deck — pick one below or build one →
          </button>
        ) : (
          <button className="menu-deck-card is-active is-editable" onClick={() => setScreen('deckbuilder')}
            title={activeDeck.isSample ? 'Prebuilt deck — open the deck builder' : 'Edit in deck builder'}>
            <MenuCardThumb name={activeDeck.repCard} skin={activeDeck.repSkin} w={56} />
            <span className="menu-deck-meta">
              <span className="menu-deck-name">{activeDeck.isSample ? '📋 ' : ''}{activeDeck.name}</span>
              <span className={'menu-deck-status ' + (activeDeck.legal ? 'ok' : 'bad')}>
                {activeDeck.legal ? '✓ Tournament legal' : '✗ Incomplete'}
              </span>
            </span>
            <span className="menu-deck-flag">{activeDeck.isSample ? 'PREBUILT' : 'EDIT →'}</span>
          </button>
        )}

        <h3 className="menu-side-title"><PixelIcon name="karten" className="menu-side-title-icon" />YOUR DECKS</h3>
        <div className="menu-side-scroll">
          {allDecks === null ? (
            <div className="menu-side-empty">Loading…</div>
          ) : allDecks.length === 0 ? (
            <button className="menu-side-empty menu-side-link" onClick={() => setScreen('deckbuilder')}>
              No decks yet — build one →
            </button>
          ) : (
            <div className="menu-deck-list">
              {allDecks.map(d => (
                <button
                  key={d.id}
                  className={'menu-deck-card'
                    + (d.isActive ? ' is-active' : '')
                    + (!d.isActive && !d.legal ? ' is-illegal' : '')
                    + (settingId === d.id ? ' is-busy' : '')}
                  onClick={() => selectDeck(d)}
                  title={d.isActive ? 'Active deck' : (d.legal ? 'Set as active deck' : 'Incomplete — finish it in the deck builder')}
                >
                  <MenuCardThumb name={d.repCard} skin={d.repSkin} w={56} />
                  <span className="menu-deck-meta">
                    <span className="menu-deck-name">{d.isSample ? '📋 ' : ''}{d.name}</span>
                    <span className={'menu-deck-status ' + (d.legal ? 'ok' : 'bad')}>
                      {d.legal ? '✓ Legal' : '✗ Incomplete'}
                    </span>
                  </span>
                  <span className="menu-deck-flag">
                    {d.isActive ? '● ACTIVE' : (settingId === d.id ? '…' : '')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

// ── PIXEL-PARTIKEL (verallgemeinert v808) ────────────────────────────
// Rein dekorativ — `aria-hidden`, `pointer-events: none`. Lage, Dauer
// und Farbe werden EINMAL ausgewuerfelt (`useMemo`), damit sie bei jedem
// Render an derselben Stelle bleiben; jedes Teilchen liest seine Werte
// aus CSS-Variablen, die `pp-particle-float` in style.css auswertet.
//
// Der Baustein hiess bis v808 `LogoParticles` und konnte nur eines. Al
// wollte Partikel „ueberall im Hintergrund, aber um den Schriftzug
// herum mehr" — statt eines zweiten, fast gleichen Bausteins bekommt
// dieser hier Parameter. Der Schriftzug und der Menuehintergrund
// unterscheiden sich damit nur noch in Anzahl, Groesse und Reichweite.
// Perf (3.11.): React.memo + Canvas (app-fx-36.jsx) — die Teilchen sind EINE Leinwand im 30-Hz-Takt statt 150–160 DOM-Animationen je Schicht;
// die Spans bleiben nur als Rueckfall (`window.__ppFxAlt`, fehlende app-fx-36).
const PixelParticles = React.memo(function PixelParticles({
  anzahl = 64,
  klasse = 'pp-logo-particles',
  teilchenKlasse = 'pp-logo-particle',
  minGroesse = 2,
  maxGroesse = 8,
  driftX = 30,
  driftY = 40,
  dauerMin = 1.8,
  dauerSpanne = 3.4,
  // ★ v1264 (SC-Glitzer): `radial` — Start nahe der MITTE der Schicht,
  // Flugrichtung rundum statt nach oben (eine Quelle, die Funken
  // „ausstoesst"). `farben` — eigene Palette statt Spielerfarbe/Weiss.
  // Ohne beide Angaben verhaelt sich die Komponente exakt wie bisher.
  radial = false,
  farben = null,
  gerade = true,      // ★ W86u2: Groesse auf gerade px runden (ganze Kunstpixel, 2 px) — auch fuer Quadrate; `false` = alte Zufallsgroesse
}) {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < anzahl; i++) {
      const dur = dauerMin + Math.random() * dauerSpanne;
      let top, left, dx, dy;
      if (radial) {
        const winkel = Math.random() * Math.PI * 2;
        const weite = 0.45 + Math.random() * 0.55;
        top = 50 + (Math.random() * 2 - 1) * 12;
        left = 50 + (Math.random() * 2 - 1) * 12;
        dx = Math.cos(winkel) * driftX * weite;
        dy = Math.sin(winkel) * driftY * weite;
      } else {
        top = Math.random() * 100;
        left = Math.random() * 100;
        dx = (Math.random() * 2 - 1) * driftX;
        dy = -(14 + Math.random() * driftY);
      }
      arr.push({
        top, left,
        size:  gerade ? Math.max(2, Math.round((minGroesse + Math.random() * (maxGroesse - minGroesse)) / 2) * 2)
                      : minGroesse + Math.floor(Math.random() * (maxGroesse - minGroesse)),
        dur,
        delay: -Math.random() * dur,                     // negativ → mitten im Zyklus starten
        dx, dy,
        max:   0.7 + Math.random() * 0.3,
        // Ueberwiegend Spielerfarbe, ein Drittel weiss fuer den Funkeleffekt.
        color: farben
          ? farben[Math.floor(Math.random() * farben.length)]
          : (Math.random() < 0.34 ? '#ffffff' : 'var(--player-color, #66b6ff)'),
      });
    }
    return arr;
    // Absichtlich einmalig: die Streuung soll sich beim Rendern nicht
    // neu wuerfeln. Die Parameter aendern sich zur Laufzeit nicht.
  }, []);
  const art = radial ? 'glitzer' : (klasse === 'pp-logo-particles' ? 'logo' : 'hintergrund');
  return (
    <div className={klasse} aria-hidden="true">
      {window.PpFx36Teilchen && !window.__ppFxAlt
        ? <window.PpFx36Teilchen art={art} teilchen={particles} />
        : particles.map((p, i) => (
        <span key={i} className={teilchenKlasse} style={{
          top: p.top + '%', left: p.left + '%',
          '--p-size': p.size + 'px',
          '--p-color': p.color,
          '--p-dur': p.dur + 's',
          '--p-delay': p.delay + 's',
          '--p-dx': p.dx + 'px',
          '--p-dy': p.dy + 'px',
          '--p-max': p.max,
        }} />
      ))}
    </div>
  );
});

// ── Anzahlen an EINER Stelle (v811) ──────────────────────────────────
// Al, 5.9.: „erhoehe noch die Anzahl, noch sind sie zu subtil."
// Die beiden Zahlen sind die Stellschrauben; alles andere haengt daran.
const PARTIKEL_LOGO = 150;        // um den Schriftzug, dichter Bereich
const PARTIKEL_HINTERGRUND = 160; // ganzer Bildschirm, weiter gestreut

/** Um den Schriftzug: dicht gedraengt, kleine Teilchen, kurze Wege. */
const LogoParticles = React.memo(function LogoParticles() {
  return <PixelParticles anzahl={PARTIKEL_LOGO} />;
});

/**
 * SC-Muenze: ruhiges Pixel-Funkeln (Release-Feinschliff: die 22 fliegenden Funken von v1264 passten nicht zum Stil des Spiels).
 * Zwei kleine Pixel-Kreuze auf der Muenze, die abwechselnd kurz aufblitzen — feste Orte, harte Bilder im 30-Hz-Raster (`steps`), keine Bewegung,
 * kein Schein. Form und Takt stehen in style.css (`.pp-sc-funkeln`). Der Name `ScGlitzer` bleibt (Plakette im Hauptmenue und im Spielerprofil-Popup).
 */
const ScGlitzer = React.memo(function ScGlitzer() {
  return <span className="pp-sc-funkeln" aria-hidden="true"><i /><i /></span>;
});
window.ScGlitzer = ScGlitzer;

/**
 * Hinter dem gesamten Menue: weiter gestreut, groessere Teilchen,
 * laengere Wege — sonst wirkt dieselbe Dichte auf Bildschirmgroesse wie
 * Rauschen. Die Schicht liegt fest im Fenster und wird abgeschaltet,
 * sobald ein Kampffeld im Baum haengt (siehe style.css).
 */
const MenuBackgroundParticles = React.memo(function MenuBackgroundParticles({ klasse = 'pp-bg-particles' }) {
  return <PixelParticles
    anzahl={PARTIKEL_HINTERGRUND}
    klasse={klasse}
    teilchenKlasse="pp-bg-particle"
    minGroesse={2}
    maxGroesse={7}
    driftX={70}
    driftY={110}
    dauerMin={5}
    dauerSpanne={9}
  />;
});

/**
 * v1265: Zoomfaktor eines Elements — gezeichnete Breite durch Layout-
 * Breite. Unter `zoom` (--ui-scale) sind Rechtecke gezeichnete Pixel,
 * Stilwerte Layout-Pixel; wer misst und dann setzt, teilt durch diesen
 * Faktor. Am Element selbst gemessen, damit auch verschachtelte Zooms
 * stimmen.
 */
function menuZoomFaktor(el, rect) {
  const r = rect || el.getBoundingClientRect();
  return (el.offsetWidth > 0 && r.width > 0) ? r.width / el.offsetWidth : 1;
}

// ═══════════════════════════════════════════
//  MAIN MENU
// ═══════════════════════════════════════════
function MainMenu() {
  const { user, setScreen, setUser, notify, setBgmMode } = useContext(AppContext);
  // ── Cheatcode (Als Auftrag): 1-2-3-4-5 nacheinander im Hauptmenü
  // schaltet sofort alle CPU-Gegner + alle Structure Decks frei
  // (Daten-Sammel-Modus). Puffer hält die letzten 5 Ziffern-Tasten;
  // jede Nicht-Ziffer setzt zurück. Bewusst ohne UI-Hinweis — es ist
  // ein Cheatcode. Der Listener lebt nur in dieser Komponente, der
  // Code wirkt also ausschließlich im Hauptmenü.
  const cheatBufRef = useRef('');
  useEffect(() => {
    const onKey = async (e) => {
      // Eingabefelder (Chat etc.) nicht abgreifen.
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') { cheatBufRef.current = ''; return; }
      if (!/^[0-9]$/.test(e.key)) { cheatBufRef.current = ''; return; }
      cheatBufRef.current = (cheatBufRef.current + e.key).slice(-5);
      // ── Kampagne (Story-Modus): dreimal die 1 ──
      // Noch nicht oeffentlich, deshalb wie der Freischalt-Cheat ueber
      // denselben Ziffernpuffer. Wird VOR dem 5er-Code geprueft, sonst
      // schluckt '11111' beide.
      if (cheatBufRef.current.slice(-3) === '111') {
        cheatBufRef.current = '';
        if (window.playSFX) window.playSFX('ui_click');
        setScreen('campaign');
        return;
      }
      // ── Pixel Academy (Story-Kampagne, Testfassung): dreimal die 2 ──
      if (cheatBufRef.current.slice(-3) === '222') {
        cheatBufRef.current = '';
        if (window.playSFX) window.playSFX('ui_click');
        setScreen('academy');
        return;
      }
      // ── Karten-Editor der Pixel Academy (Entwickler-Werkzeug, public/academy/mapedit/): viermal die 3 ──
      if (cheatBufRef.current.slice(-4) === '3333') {
        cheatBufRef.current = '';
        if (window.playSFX) window.playSFX('ui_click');
        setScreen('mapeditor');
        return;
      }
      // ── Alle Skins freischalten: viermal die 4 ──
      if (cheatBufRef.current.slice(-4) === '4444') {
        cheatBufRef.current = '';
        try {
          const data = await api('/cheat/unlock-skins', { method: 'POST' });
          notify(data.newSkins ? `🔓 Cheat activated: +${data.newSkins} Skins unlocked!` : '🔓 You already own every Skin!', 'success');
        } catch (err) {
          notify(err.message || 'Cheat failed', 'error');
        }
        return;
      }
      if (cheatBufRef.current !== '12345') return;
      cheatBufRef.current = '';
      try {
        const data = await api('/cheat/unlock-all', { method: 'POST' });
        notify(`🔓 Cheat activated: +${data.newOpponents} opponents, +${data.newStructures} Structure Decks unlocked!`, 'success');
      } catch (err) {
        notify(err.message || 'Cheat failed', 'error');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // ── Menu top-anchor ──
  // Out of the box, .screen-center vertically centers the whole menu
  // (title + buttons + user-info), so when the Puzzle submenu opens
  // the menu grows in BOTH directions and the top creeps upward. We
  // measure the collapsed-state top of the menu's first natural child
  // once on mount, then switch the layout from `justify-content: center`
  // to `flex-start` with a captured `padding-top` that visually
  // matches that position. After this anchor is locked in, opening the
  // submenu only extends the menu DOWNWARD — the title and the rest
  // of the page sit exactly where they did when the menu was collapsed.
  const screenRef = useRef(null);
  const menuBodyRef = useRef(null);
  const [menuTopPad, setMenuTopPad] = useState(null);
  // Top offset + height (px) of the menu-body strip — used to align the
  // flanking hub panels with the button strip and match its height.
  const [panelTop, setPanelTop] = useState(null);
  const [panelHeight, setPanelHeight] = useState(null);
  useLayoutEffect(() => {
    if (menuTopPad !== null || !screenRef.current) return;
    const screenEl = screenRef.current;
    // Find the first non-absolutely-positioned child — skipping the
    // logout/volume tray that floats over the corner. That child is
    // the menu's natural visual top (the title <h1>).
    const firstFlowChild = Array.from(screenEl.children).find(c => {
      const cs = getComputedStyle(c);
      // `display: contents` (die Huelle `.menu-topleft`, v836) hat keinen
      // eigenen Kasten — ihr Rect waere 0/0 und der Anker saesse falsch.
      if (cs.display === 'contents') return false;
      return cs.position !== 'absolute' && cs.position !== 'fixed';
    });
    if (!firstFlowChild) return;
    const screenRect = screenEl.getBoundingClientRect();
    const childRect = firstFlowChild.getBoundingClientRect();
    // Drop the strip (and the side panels that align to it) below its
    // natural centered position, so there's a generous gap under the top
    // row; the slack is taken from the bottom margin.
    const MENU_VERTICAL_DROP = 40;
    // ★★ v1265: EINHEITEN UNTER `zoom` (dieselbe Falle wie der
    // Editor-Scaler, siehe CARD_API). `.screen-center` traegt
    // `zoom: var(--ui-scale)`; Rechtecke liefern GEZEICHNETE Pixel, das
    // Polster hier ist aber ein CSS-Wert in LAYOUT-Pixeln. Ungeteilt lag
    // die Oberkante der Kaesten bei gleichem Layout je nach Fenster bei
    // 84 (1366×768), 150 (1600×900) oder 240 px (1920×1080) — bei
    // kleinen Fenstern ragte die Kopfzeile in die Kaesten.
    const z = menuZoomFaktor(screenEl, screenRect);
    setMenuTopPad(Math.max(0, (childRect.top - screenRect.top) / z) + MENU_VERTICAL_DROP);
  }, [menuTopPad]);
  // Once the menu's vertical anchor is locked in, measure where the
  // button strip (menu-body) begins and how tall it is, so the side
  // panels line up with its top and match its height. Re-runs on the
  // anchor recompute (mount + resize) and when the puzzle submenu
  // toggles (which changes the strip's height).
  useLayoutEffect(() => {
    if (menuTopPad === null || !screenRef.current || !menuBodyRef.current) return;
    const screenRect = screenRef.current.getBoundingClientRect();
    const bodyRect = menuBodyRef.current.getBoundingClientRect();
    // v1265: in Layout-Pixel umrechnen — `top`/`height` der Seitenkaesten
    // und der Logo-Huelle sind CSS-Werte (siehe oben).
    const z = menuZoomFaktor(screenRef.current, screenRect);
    setPanelTop(Math.max(0, (bodyRect.top - screenRect.top) / z));
    setPanelHeight(Math.round(bodyRect.height / z));
    // ★★ v1281 (Als Befund 22.9.: „im Vollbildmodus ist der Avatar falsch
    // platziert, das Layout laesst keinen Platz dafuer"). Die Breiten der
    // Seitenkaesten und der linken Gasse mischten `%` (vom GEZOOMTEN
    // Menue) mit `vw` (vom UNGEZOOMTEN Fenster). Unter Zoom laufen beide
    // auseinander: bei 1920x1080 (Zoom 1.2) wurde der Kasten 564 statt
    // 470 px breit, die Gasse schrumpfte auf 89 px — und der 192 px
    // breite Avatar ragte links heraus. `--menu-vw` ist 1 vw in
    // LAYOUT-Pixeln; alle Menuebreiten rechnen seit v1281 damit.
    screenRef.current.style.setProperty('--menu-vw', (window.innerWidth / z / 100) + 'px');
    // ★ Avatar/Name ueber der Spielerliste (Befund im Desktop-Client): die Gasse wird nicht mehr nur aus der Formel in style.css errechnet, sondern aus dem,
    // was wirklich da ist — dem Abstand zwischen Fensterrand und linkem Seitenkasten (nach dem Setzen von `--menu-vw` gemessen). Weichen Formel und
    // Wirklichkeit ab (Zoom des Clients, Fensterwechsel), bleibt der Avatar trotzdem in seiner Gasse.
    const kasten = screenRef.current.querySelector('.menu-side-left');
    if (kasten) {
      const gasse = (kasten.getBoundingClientRect().left - screenRect.left) / z;
      if (Number.isFinite(gasse)) screenRef.current.style.setProperty('--menu-gasse', Math.max(0, Math.floor(gasse) - 6) + 'px');
    }
  }, [menuTopPad]);
  // Reset the anchor on viewport resize so a window-size change still
  // looks centered when collapsed. The next layout effect re-measures
  // against the new viewport.
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setMenuTopPad(null));
    };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
  }, []);
  const [puzzleBrowserOpen, setPuzzleBrowserOpen] = useState(false);
  const [puzzleList, setPuzzleList] = useState(null); // null = not loaded, [] = empty
  const [puzzleAttemptState, setPuzzleAttemptState] = useState(null);
  const puzzleAttemptRoom = useRef(null);
  const [scFloat, setScFloat] = useState(null); // { amount, id }

  // ── Daily challenge ──
  // null = not loaded; otherwise the /api/daily payload.
  const [daily, setDaily] = useState(null);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [dailyStarting, setDailyStarting] = useState(false);
  const [dailyTick, setDailyTick] = useState(0); // forces re-render of the countdown

  const loadDaily = useCallback(() => {
    api('/daily').then(setDaily).catch(() => {});
  }, []);

  useEffect(() => { loadDaily(); }, [loadDaily]);

  // Re-poll once the next 12:00 CET reset is reached so the button
  // re-highlights without requiring a page refresh.
  useEffect(() => {
    if (!daily?.nextResetTs) return;
    const nowMs = Date.now();
    const fireAt = (daily.nextResetTs * 1000) - (daily.nowTs * 1000 - nowMs);
    const ms = Math.max(0, fireAt - nowMs) + 1500;
    // Cap at a 24h timer so an absurdly off clock doesn't disable polling.
    const t = setTimeout(loadDaily, Math.min(ms, 24 * 60 * 60 * 1000));
    return () => clearTimeout(t);
  }, [daily?.nextResetTs, daily?.nowTs, loadDaily]);

  // Tick the countdown inside the modal once per second.
  useEffect(() => {
    if (!dailyOpen || !daily?.active) return;
    const t = setInterval(() => setDailyTick(x => x + 1), 1000);
    return () => clearInterval(t);
  }, [dailyOpen, daily?.active]);

  const openDaily = async () => {
    setDailyOpen(true);
    if (daily?.available && !dailyStarting) {
      setDailyStarting(true);
      try {
        const data = await api('/daily/start', { method: 'POST' });
        setDaily(data);
      } catch (e) {
        notify(e.message || 'Failed to start daily challenge', 'error');
        // Refresh in case the server now disagrees about availability.
        loadDaily();
      }
      setDailyStarting(false);
    }
  };

  const closeDaily = () => setDailyOpen(false);

  // Build a fresh, empty deck with the three Daily Heroes pre-slotted, then
  // jump straight into the deck editor on it.
  const [creatingDailyDeck, setCreatingDailyDeck] = useState(false);
  const createDailyDeck = async () => {
    if (creatingDailyDeck || !(daily?.heroes?.length === 3)) return;
    setCreatingDailyDeck(true);
    try {
      const heroes = daily.heroes.map((name) => {
        const c = CARDS_BY_NAME[name];
        return { hero: name, ability1: c?.startingAbility1 || null, ability2: c?.startingAbility2 || null };
      });
      const created = await api('/decks', { method: 'POST', body: JSON.stringify({ name: 'Daily Deck' }) });
      const id = created.deck.id;
      await api('/decks/' + id, { method: 'PUT', body: JSON.stringify({
        name: 'Daily Deck', mainDeck: [], heroes, potionDeck: [], sideDeck: [], isDefault: false,
      }) });
      // Tell the deck editor which deck to open on mount.
      window._deckBuilderOpenDeckId = id;
      setDailyOpen(false);
      setScreen('deckbuilder');
    } catch (e) {
      notify(e.message || 'Failed to create Daily Deck', 'error');
    }
    setCreatingDailyDeck(false);
  };

  // Escape to close the daily modal.
  useEffect(() => {
    if (!dailyOpen) return;
    const h = (e) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        setDailyOpen(false);
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [dailyOpen]);

  // Tutorial state — the flow itself lives in the shared useTutorialFlow hook.
  const [tutorialBrowserOpen, setTutorialBrowserOpen] = useState(false);
  const { tutorialList, tutorialAttemptState, startTutorialAttempt, onTutorialAttemptLeave } = useTutorialFlow(tutorialBrowserOpen);
  // Tutorial-Karten schon im Hauptmenue tropfenweise bereitlegen (der Start einer Mission soll nicht ruckeln).
  useEffect(() => { const t = setTimeout(() => { if (window.ppTutorialVorwaermen) window.ppTutorialVorwaermen(); }, 3000); return () => clearTimeout(t); }, []);

  // Singleplayer lives in its own screen now (see SingleplayerScreen).
  // MainMenu just routes to it via setScreen('singleplayer').

  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch {}
    window.AUTH_TOKEN = null;
    setUser(null);
  };
  // Gast: Name/Avatar fuehren zur Anmeldung (ein Gast hat kein richtiges Profil), sonst ins Profil.
  const profilOeffnen = () => { if (user.isGuest && window.ppOpenGuestRegister) window.ppOpenGuestRegister(); else setScreen('profile'); };

  // ── ESCAPE IM HAUPTMENUE FRAGT NACH DEM AUSLOGGEN (Als Vorgabe 17.8.) ─
  // „Im Hauptmenue Escape zu druecken, sollte das ‚Really log out?'-
  //  Submenue aufrufen, als haette man Logout geklickt."
  //
  // Nur, wenn sonst NICHTS offen ist: sonst wuerde Escape gleichzeitig
  // das Tagesfenster schliessen UND die Abmeldefrage aufmachen. Die
  // anderen Fenster registrieren ihre eigenen Escape-Behandlungen in der
  // Capture-Phase und rufen `stopImmediatePropagation()` — dieser
  // Listener haengt deshalb bewusst in der BUBBLE-Phase und kommt gar
  // nicht erst dran, solange eines von ihnen offen ist.
  useEffect(() => {
    if (logoutConfirm) return;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.repeat) return;
      if (e.target?.closest?.('input, textarea, [contenteditable="true"]')) return;
      setLogoutConfirm(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [logoutConfirm]);

  // Close the logout confirmation on Escape or an outside click.
  useEffect(() => {
    if (!logoutConfirm) return;
    const onDown = (e) => { if (!e.target.closest('.menu-logout-confirm-wrap')) setLogoutConfirm(false); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); setLogoutConfirm(false); } };
    window.addEventListener('mousedown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    return () => { window.removeEventListener('mousedown', onDown, true); window.removeEventListener('keydown', onKey, true); };
  }, [logoutConfirm]);

  // ── KEIN FOKUSRAHMEN NACH ESCAPE ────────────────────────────────────
  // Der geklickte Menueknopf behielt beim Oeffnen eines Unterfensters
  // (Daily, Puzzle-Bibliothek, How to Play, Abmeldefrage) den Fokus.
  // Schliesst man das Fenster dann per Escape, gilt die letzte Eingabe als
  // Tastatur — der Browser wertet den Fokus als `:focus-visible` und
  // zeichnet den (gestrichelten) Fokusrahmen um den Knopf. Deshalb gibt
  // der Knopf den Fokus ab, sobald eines der Fenster aufgeht.
  useEffect(() => {
    if (!(dailyOpen || puzzleBrowserOpen || tutorialBrowserOpen || logoutConfirm)) return;
    const el = document.activeElement;
    if (el && el.tagName === 'BUTTON' && screenRef.current?.contains(el)
        && !el.closest('.menu-logout-frage')) el.blur();
  }, [dailyOpen, puzzleBrowserOpen, tutorialBrowserOpen, logoutConfirm]);

  // Fetch puzzle list when browser opens
  useEffect(() => {
    if (!puzzleBrowserOpen) return;
    socket.emit('get_puzzles');
    const onList = (list) => setPuzzleList(list);
    socket.on('puzzle_list', onList);
    return () => socket.off('puzzle_list', onList);
  }, [puzzleBrowserOpen]);

  // Listen for puzzle game state during attempts
  useEffect(() => {
    if (!puzzleBrowserOpen) return;
    const onGameState = (state) => {
      if (state.isPuzzle && !state.isTutorial) {
        puzzleAttemptRoom.current = state.roomId;
        setPuzzleAttemptState(state);
      }
    };
    const onPuzzleError = (msg) => notify('Puzzle error: ' + msg, 'error');
    socket.on('game_state', onGameState);
    socket.on('puzzle_error', onPuzzleError);
    return () => { socket.off('game_state', onGameState); socket.off('puzzle_error', onPuzzleError); };
  }, [puzzleBrowserOpen, notify]);

  // Escape key: close browser or leave attempt
  useEffect(() => {
    if (!puzzleBrowserOpen) return;
    const h = (e) => {
      if (e.key === 'Escape') {
        if (puzzleAttemptState) return; // GameBoard handles its own Escape
        setPuzzleBrowserOpen(false);
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [puzzleBrowserOpen, puzzleAttemptState]);

  const startPuzzleAttempt = (puzzle) => {
    window._currentPuzzleAttempt = { puzzleId: puzzle.puzzleId, difficulty: puzzle.difficulty };
    socket.emit('start_puzzle_attempt', { puzzleId: puzzle.puzzleId, difficulty: puzzle.difficulty });
  };

  const onPuzzleAttemptLeave = useCallback(() => {
    const gs = puzzleAttemptState;
    const roomId = puzzleAttemptRoom.current;
    const result = gs?.result;
    if (roomId) socket.emit('leave_game', { roomId });
    setPuzzleAttemptState(null);
    puzzleAttemptRoom.current = null;
    // Refresh puzzle list to show updated checkmarks
    socket.emit('get_puzzles');
    if (result) {
      const success = result.isPuzzle && result.puzzleResult === 'success';
      if (success && result.scAwarded > 0) {
        setScFloat({ amount: result.scAwarded, id: Date.now() });
        // Optimistically refresh the local SC counter — the server
        // already incremented `users.sc` in the DB during
        // `puzzleEndGame`, but `setUser` isn't called there and
        // there's no auth refresh until the next `/auth/me` poll.
        // Without this update the menu's SC display lags (still
        // shows the pre-puzzle balance) until the user navigates
        // away and back or reloads.
        setUser(u => u ? { ...u, sc: (u.sc || 0) + result.scAwarded } : u);
        notify(`🧩 Puzzle cleared! +${result.scAwarded} 🪙`, 'success');
      } else if (success) {
        notify('🧩 Puzzle cleared!', 'success');
      } else {
        notify('Puzzle not cleared — try again!', 'info');
      }
    }
  }, [puzzleAttemptState, notify, setUser]);

  // ── Tutorial system — list fetch, attempt board state and intro textboxes
  // all live in the shared useTutorialFlow hook (called above). The Escape
  // handler stays here because it's tied to this screen's modal. ──
  useEffect(() => {
    if (!tutorialBrowserOpen) return;
    const h = (e) => {
      if (e.key === 'Escape') {
        if (tutorialAttemptState) return;
        setTutorialBrowserOpen(false);
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [tutorialBrowserOpen, tutorialAttemptState]);

  // Puzzle-Versuche laufen auf `bgm_puzzle_probieren`, Tutorials weiter
  // auf dem alten `bgm_puzzle` — Al hat die beiden neuen Stuecke
  // ausdruecklich fuer Puzzles bestellt, nicht fuers Tutorial.
  // Der Rumpf deckt alle Faelle ab; das Aufraeumen laeuft NUR beim
  // Verlassen des Menues. Ein `return () => setBgmMode('menu')` an einem
  // Effekt mit Deps feuert bei JEDEM Dep-Wechsel vor dem Rumpf — im
  // Creator hat genau das die Probieren-Musik ueberschrieben.
  // Antonias Auftritt/Abgang schaltet das Tutorial-Thema um. `antoniaHere`
  // steht in den Deps, damit ein Wechsel MITTEN im Tutorial greift.
  const antoniaHere = useAntoniaPresent();
  useEffect(() => {
    if (!setBgmMode) return;
    // Puzzle-Ergebnis: Sieg- bzw. Niederlage-Thema, solange der
    // Ergebnis-Screen steht. Tutorials sind hier BEWUSST nicht dabei —
    // bei ihnen laeuft das Tutorial-Thema noch durch den Outro-Dialog,
    // und GameBoard schaltet erst mit der Fanfare um (v184).
    const _pr = puzzleAttemptState?.result;
    const _tr = tutorialAttemptState?.result;
    if (_pr && typeof _pr.winnerIdx === 'number') {
      setBgmMode(_pr.winnerIdx === puzzleAttemptState.myIndex ? 'win' : 'defeat');
    }
    else if (puzzleAttemptState) setBgmMode('puzzleAttempt');
    // Tutorial-NIEDERLAGE: sofort aufs Niederlage-Thema.
    //
    // Warum nur die Niederlage: bei einem SIEG laeuft danach der
    // Outro-Dialog, und v184 haelt dafuer bewusst das Tutorial-Thema —
    // GameBoard schaltet dort erst mit der Fanfare auf `win`. Weil der
    // Effekt in GameBoard (Kind) VOR diesem hier (Elternteil) laeuft,
    // ueberschrieb dieser Effekt beim Ergebniswechsel das gerade
    // gesetzte `defeat` wieder mit dem Tutorial-Thema. Beim Sieg fiel es
    // nicht auf, weil die Fanfare dort erst SPAETER feuert (nach dem
    // Outro) und dieser Effekt bis dahin nicht erneut laeuft.
    else if (_tr && typeof _tr.winnerIdx === 'number'
             && _tr.winnerIdx !== tutorialAttemptState.myIndex) setBgmMode('defeat');
    // BEWUSST ohne `!result`: zwischen dem Sieg und der Fanfare laeuft
    // noch der Outro-Dialog, und dabei soll das Tutorial-Thema WEITER
    // spielen. Den Wechsel aufs Menue-Thema stoesst GameBoard an, wenn
    // die Fanfare feuert — der Fanfaren-Duck haelt ihn zurueck und wendet
    // ihn direkt danach an, also nahtlos.
    else if (tutorialAttemptState) setBgmMode(antoniaHere ? 'tutorialAntonia' : 'tutorial');
    else setBgmMode('menu');
  }, [puzzleAttemptState, tutorialAttemptState, antoniaHere, setBgmMode]);

  // Startzustand je Tutorial-Durchgang aus dem SKRIPT lesen, nicht
  // pauschal auf "abwesend" setzen: in Tutorial 6 und 7 ist Antonia die
  // linke Dauer-Sprecherin und damit von der ersten Sekunde an da — noch
  // bevor die erste Textbox aufgeht. Beim Ende wieder loeschen, damit
  // ein neuer Lauf nichts erbt.
  useEffect(() => {
    if (!setAntoniaPresent) return;
    if (!tutorialAttemptState) { setAntoniaPresent(false); return; }
    if (tutorialStartsWithAntonia && tutorialStartsWithAntonia(window._currentTutorialNum)) {
      setAntoniaPresent(true);
    }
  }, [tutorialAttemptState]);

  const menuBgmRef = useRef(setBgmMode);
  menuBgmRef.current = setBgmMode;
  useEffect(() => () => { if (menuBgmRef.current) menuBgmRef.current('menu'); }, []);

  // Render GameBoard during tutorial attempt
  if (tutorialAttemptState) {
    const GameBoard = window.GameBoard;
    return (
      <GameBoard
        gameState={tutorialAttemptState}
        lobby={{ id: tutorialAttemptState.roomId }}
        onLeave={onTutorialAttemptLeave}
        decks={[]}
        sampleDecks={[]}
        selectedDeck={null}
        setSelectedDeck={() => {}}
      />
    );
  }

  // Render GameBoard during puzzle attempt
  if (puzzleAttemptState) {
    const GameBoard = window.GameBoard;
    return (
      <GameBoard
        gameState={puzzleAttemptState}
        lobby={{ id: puzzleAttemptState.roomId }}
        onLeave={onPuzzleAttemptLeave}
        decks={[]}
        sampleDecks={[]}
        selectedDeck={null}
        setSelectedDeck={() => {}}
      />
    );
  }

  return (
    <div ref={screenRef}
         className="screen-center main-menu-screen"
         style={{
           flexDirection: 'column',
           gap: 20,
           position: 'relative',
           // The player's own colour, exposed as a custom property so the
           // ornate frames on the menu strip + side panels can all pick it
           // up via inheritance.
           '--player-color': user.color || '#66b6ff',
           // Konturfarbe fuer Spielername und Logo-Aussenkante: schwarz,
           // bei sehr dunkler Spielerfarbe weiss (ppUmrissFarbe).
           '--pp-umriss': ppUmrissFarbe(user.color || '#66b6ff'),
           // Once the collapsed-state top is captured, anchor it via
           // `padding-top` + `flex-start` so submenu toggles only
           // grow the menu downward.
           ...(menuTopPad !== null && { justifyContent: 'flex-start', paddingTop: menuTopPad }),
         }}>
      <MenuCardBackground />
      {/* Partikel im Hauptmenue (v810): HIER und nicht ueber die feste
          Schicht in App. Die Kartenwand darueber ist ein DECKENDER
          Vollbildkasten (`.menu-card-bg`, `background: var(--bg1)`) —
          alles dahinter ist unsichtbar, und genau deshalb waren die
          Partikel im Login zu sehen, im Hauptmenue aber nicht.
          Diese Schicht liegt direkt NACH der Wand und damit ueber ihr,
          aber vor dem Menueinhalt: beide stehen auf z-Ebene 0, ueber die
          Reihenfolge im Baum entschieden. */}
      <MenuBackgroundParticles klasse="pp-menu-particles" />
      <MenuLeaderboardPanel top={panelTop} height={panelHeight} />
      <MenuPlayerPanel top={panelTop} height={panelHeight} />
      {/* Brand logo (data/logo.png) — decoupled from the top row and centered
          vertically in the gap between the top of the screen and the menu boxes
          (the wrapper spans top:0 → panelTop, which is the top of .menu-body).
          The pp-logo-tint/-licht overlays paint the player colour onto it. */}
      <div className="pp-logo-wrap" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: panelTop != null ? panelTop : 160, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5, pointerEvents: 'none' }}>
        <div className="pp-logo-stack">
          <LogoParticles />
          <PpLogoBild />
          {/* ★ v1264 (Al 22.9.): wandernder Foil-Glanz ueber dem
              Schriftzug, auf die Buchstaben maskiert (style.css,
              `.pp-glanz--logo`). */}
          <GlanzBand klasse="pp-glanz--logo" />
        </div>
      </div>
      {/* ── OBEN LINKS (v836): Statistik-Plaketten und Name/Avatar in EINER
          Huelle. Auf dem Desktop ist die Huelle `display: contents` — die
          beiden Bloecke liegen genau wie vorher (Plaketten oben links,
          Name+Avatar in der Rinne neben dem Bestenlisten-Kasten). Im
          Telefon-Layout wird die Huelle zu einer Zeile oben links:
          Avatar, Name, ELO, SC nebeneinander — die Rinne gibt es dort nicht
          mehr (Als Befund 8.9.: „Avatar und Spielername zu weit links und
          halb aus dem Bild"). Alle Layout-Masse stehen in style.css unter
          `.menu-stats` / `.menu-profile-gutter` / `.menu-corner`; Inline
          bleibt nur, was vom Spieler abhaengt (Farbe, Bild, Messwerte). */}
      <LangFlag menu />
      <div className="menu-topleft">
      <div className="menu-stats">
        <div className="menu-stats-row">
          {/* ELO + SC stats (the name now lives above the avatar below). */}
          {/* v1263 (Al 21.9.): Elo/SC „aufgehuebscht" — Plakettenform mit
              Beschriftung, Glanz und Schlagschatten (CSS .menu-stat-badge). */}
          {/* v1264 (Al 22.9.): dieselben inneren Pixel-Ecken wie die grossen
              Menuekaesten (`pp-eckzier`, eine Definition fuer beide). */}
          <span className="badge menu-stat-badge pp-eckzier" style={{ background: 'color-mix(in srgb, var(--player-color, #66b6ff) 14%, var(--menu-surface))', color: 'var(--player-color, #66b6ff)' }}>
            <span className="menu-stat-label">⚔ ELO</span><span className="menu-stat-value">{user.elo}</span>
          </span>
          <span className="badge menu-stat-badge menu-stat-badge--sc pp-eckzier" style={{ background: 'color-mix(in srgb, #fad54a 12%, var(--menu-surface))', color: '#fad54a' }}>
            <span className="menu-stat-coin-wrap"><img src="/data/sc.png" className="menu-stat-coin" /><ScGlitzer /></span><span className="menu-stat-label">SC</span><span className="menu-stat-value">{user.sc || 0}</span>
          </span>
        </div>
      </div>
      {/* Player name stacked directly above the avatar, both horizontally
          centered in the gutter between the screen edge and the Top Players
          panel (equal gaps on both sides). Clicking either opens the profile. */}
      <div className="menu-profile-gutter" style={panelTop != null ? { top: panelTop } : undefined}>
        <span className="orbit-font menu-player-name" role="button" tabIndex={0} onClick={profilOeffnen} title={user.isGuest ? 'Sign up to keep your progress' : 'View Profile'}
          style={{ color: user.color || 'var(--accent)' }}>{user.username}</span>
        <div className="menu-profile-avatar" role="button" tabIndex={0} onClick={profilOeffnen} title={user.isGuest ? 'Sign up to keep your progress' : 'View Profile'}
          style={{
            color: user.color || 'var(--accent)',
            borderColor: user.color || 'var(--accent)',
            boxShadow: '0 0 18px ' + (user.color || 'var(--accent)') + '55',
          }}>
          {user.avatar
            ? <window.PlayerAvatar name={user.username} src={user.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }} />
            : <span className="menu-profile-avatar-fallback">👤</span>}
        </div>
      </div>
      </div>
      <div className="menu-corner">
        {/* ★ v1472 (Als Befund 28.9.: „Im Hauptmenü sollen das
            Lautsprecher-Icon und der Logout-Button Plätze tauschen (Logout
            rechts, Lautstärke links) und der Discord-Button soll mit dem
            Logout-Button mit nach rechts wandern."). Lautsprecher steht
            jetzt VOR LOGOUT; Discord haengt per `grid-column: 2`
            (style.css, `.menu-corner .discord-btn--block`) unter LOGOUT
            in der rechten Spalte. Im Telefon-Layout (Flex-Zeile) ergibt
            dieselbe Reihenfolge: Lautsprecher, LOGOUT, Discord. */}
        <div className="menu-corner-row">
          <VolumeControl />
          <div className="menu-logout-confirm-wrap" style={{ position: 'relative' }}>
            {/* v1263 (Al 21.9.): so hoch wie Elo/SC-Plakette (46 px), Breite skaliert mit — Masse in .menu-logout-btn--gross */}
            <button className="btn menu-logout-btn menu-logout-btn--gross" onClick={() => setLogoutConfirm(v => !v)}>LOGOUT</button>
            {logoutConfirm && (
              /* Eine Nummer groesser (Als Vorgabe 17.8.). Die Position
                 bleibt — das Feld haengt unter dem LOGOUT-Knopf und
                 rechtsbuendig, sonst wanderte es aus der Ablage heraus.
                 Aussehen (Pixelfenster, Knoepfe im Kartenstil) in
                 style.css unter `.menu-logout-frage`. */
              <div className="menu-logout-frage" role="dialog" aria-label="Log out">
                <div className="menu-logout-frage-text">{user.isGuest ? 'Log out? Guest progress will be lost!' : 'Really log out?'}</div>
                <div className="menu-logout-frage-knoepfe">
                  <button className="btn menu-logout-ja" onClick={logout}>YES</button>
                  <button className="btn menu-logout-nein" onClick={() => setLogoutConfirm(false)}>NO</button>
                </div>
              </div>
            )}
          </div>
        </div>
        <DiscordButton block />
      </div>
      <div ref={menuBodyRef} className="menu-body ornate-frame" style={{ position: 'relative', zIndex: 1 }}>
        <div className="animate-in menu-buttons">
          {/* Bewusst OHNE Icons: Beschriftung mittig, ein Pfeil rechts, der
              beim Ueberfahren hineingleitet (style.css,
              „HAUPTMENUE-AUFHUEBSCHUNG"). PLAY ONLINE ist der
              Hauptknopf: gefuellt in der Spielerfarbe, mit Glanzband. */}
          <button className="btn btn-big menu-nav-btn menu-nav-btn--primary" onClick={() => setScreen('play')}>
            <span className="menu-nav-label">PLAY ONLINE</span>
            <PixelIcon name="pfeil" className="menu-nav-pfeil" />
            <GlanzBand klasse="pp-glanz--knopf" />
          </button>
          {/* Allein spielen: zwei halbe Knöpfe wie beim Puzzle-Paar (Spielgestalter 31.12.2026: kein Zwischenfenster). ARCADE öffnet die Liste aus app-arcade.jsx;
              schon beim Zeigen auf den Knopf lädt das Startbild und das erste Spiel läuft unsichtbar vor. */}
          <div className="menu-nav-row">
            <button data-menu="cpu" className="btn btn-big menu-nav-btn menu-nav-btn--half" onClick={() => setScreen('singleplayer')}>
              <span className="menu-nav-label">VS CPU</span></button>
            <button data-menu="arcade" className="btn btn-big menu-nav-btn menu-nav-btn--half" onPointerEnter={() => window.ppArcadeListe && window.ppArcadeListe()} onClick={() => setArcadeOpen(true)}>
              <span className="menu-nav-label">ARCADE</span></button>
          </div>
          <button className="btn btn-big menu-nav-btn menu-nav-btn--daily" onClick={openDaily} title="Daily Challenge">
            <span className="menu-nav-label">DAILY{daily?.active && daily?.claimedBig ? ' ✓' : ''}</span>
            <PixelIcon name="pfeil" className="menu-nav-pfeil" />
            {/* Heute noch nicht gestartet → kleines NEW-Schild an der Ecke. */}
            {daily?.available && <span className="menu-nav-badge">NEW</span>}
          </button>
          {/* Puzzle pair: two half-width buttons sharing one row. */}
          <div className="menu-nav-row">
            <button className="btn btn-big menu-nav-btn menu-nav-btn--half" onClick={() => setScreen('puzzle-create')}>
              <span className="menu-nav-label">CREATE PUZZLE</span></button>
            <button className="btn btn-big menu-nav-btn menu-nav-btn--half" onClick={() => setPuzzleBrowserOpen(true)}>
              <span className="menu-nav-label">ATTEMPT PUZZLE</span></button>
          </div>
          <button className="btn btn-big menu-nav-btn" onClick={() => setScreen('deckbuilder')}>
            <span className="menu-nav-label">DECK EDITOR</span>
            <PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          <button className="btn btn-big menu-nav-btn" onClick={() => setScreen('shop')}>
            <span className="menu-nav-label">SHOP</span>
            <PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          {user.isGuest ? (
            /* Gast: kein richtiges Profil — stattdessen SIGN UP (mit Lotsen-Schein und Glanz). Der Fortschritt des Gast-Laufs zieht ins neue Konto um. */
            <button data-menu="signup" className="btn btn-big menu-nav-btn pp-lotse" onClick={() => window.ppOpenGuestRegister && window.ppOpenGuestRegister()}
              title="Create an account — everything you unlocked as a guest is kept">
              <span className="menu-nav-label">SIGN UP</span>
              <PixelIcon name="pfeil" className="menu-nav-pfeil" />
              <LotsenGlanz />
            </button>
          ) : (
            <button className="btn btn-big menu-nav-btn" onClick={() => setScreen('profile')}>
              <span className="menu-nav-label">PROFILE</span>
              <PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          )}
          {/* How to Play replaces the old Tutorial + Rules buttons; it opens
              the tutorial browser, which now always offers View Rules. */}
          <button data-menu="howto" className="btn btn-big menu-nav-btn" onClick={() => setTutorialBrowserOpen(true)}>
            <span className="menu-nav-label">HOW TO PLAY</span>
            <PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          {user.isGuest && (
            <div className="menu-gast-hinweis">Playing as a guest: nothing is saved until you sign up. Everything you unlock now comes with you.</div>
          )}
        </div>
      </div>

      {/* ── Arcade Games ── */}
      {arcadeOpen && window.ArcadeModal && <window.ArcadeModal onClose={() => setArcadeOpen(false)} setScreen={setScreen} />}

      {/* ── Daily Challenge Modal ── */}
      {dailyOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={(e) => { if (e.target === e.currentTarget) closeDaily(); }}>
          <div className="menu-popup-dither pp-fenster" style={{ background: 'var(--bg2)', width: 700, maxWidth: '92vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div className="pp-fenster-kopf" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', position: 'relative' }}>
              <h3 className="orbit-font title-outline" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)', margin: 0, whiteSpace: 'nowrap', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>DAILY CHALLENGE</h3>
              <button className="btn" onClick={closeDaily} style={{ padding: '2px 10px', fontSize: 10 }}>✕</button>
            </div>
            <div style={{ padding: '18px 22px 22px', overflow: 'hidden auto' }}>
              {(dailyStarting || daily === null) ? (
                <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 30, fontSize: 13 }}>Loading…</div>
              ) : (daily.active && daily.heroes?.length === 3) ? (
                <>
                  <div style={{ color: 'var(--text1)', fontSize: 13, lineHeight: 1.55, marginBottom: 14, textAlign: 'center' }}>
                    Win a game today with <b style={{ color: 'var(--player-color)' }}>2 of these Heroes</b> in your deck to earn{' '}
                    <b style={{ color: 'var(--player-color)' }}>{daily?.betraege?.zweiHelden ?? 50} bonus <CoinIcon size={14} /></b>,<br />
                    or <b style={{ color: 'var(--player-color)' }}>all 3 for {daily?.betraege?.dreiHelden ?? 100} bonus <CoinIcon size={14} /></b>!
                  </div>
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
                    {daily.heroes.map((name) => {
                      const card = CARDS_BY_NAME[name];
                      return (
                        <div key={name} style={{ width: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                          {card ? (
                            <CardMini card={card} onClick={() => {}}
                              style={{ width: 150, height: 210, cursor: 'default', borderColor: 'var(--player-color)', boxShadow: '0 0 12px color-mix(in srgb, var(--player-color) 30%, transparent)' }} />
                          ) : (
                            <div style={{ width: 150, height: 210, borderRadius: 6, border: '1px solid var(--player-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: 11, textAlign: 'center', padding: 8 }}>{name}</div>
                          )}
                          <div style={{ fontSize: 11, color: 'var(--text2)', textAlign: 'center' }}>{name}</div>
                        </div>
                      );
                    })}
                  </div>
                  {/* One-click: spin up a fresh deck with all 3 Daily Heroes
                      pre-slotted and drop the player into the deck editor. */}
                  <button className="btn" onClick={createDailyDeck} disabled={creatingDailyDeck}
                    style={{ display: 'block', width: '100%', marginBottom: 14, padding: '11px', fontSize: 13, borderColor: 'var(--player-color)', color: 'var(--player-color)', background: 'color-mix(in srgb, var(--player-color) 12%, transparent)', fontWeight: 700, letterSpacing: 1 }}>
                    {creatingDailyDeck ? 'CREATING…' : 'CREATE DAILY DECK'}
                  </button>
                  {(() => {
                    const _ = dailyTick; // re-render hook for the live countdown
                    const nowMs = Date.now();
                    // Time remaining in seconds, measured against the wallclock
                    // delta since the /api/daily fetch (handles any client/server
                    // clock skew).
                    const remainSec = Math.max(0, Math.floor((daily.expiresTs - daily.nowTs) - (nowMs - daily.nowTs * 1000) / 1000));
                    const h = Math.floor(remainSec / 3600);
                    const m = Math.floor((remainSec % 3600) / 60);
                    const s = remainSec % 60;
                    const tStr = (h > 0 ? `${h}h ` : '') + `${m}m ${String(s).padStart(2, '0')}s`;
                    // Player colour normally; red once under an hour remains.
                    const timerColor = remainSec < 3600 ? '#f03232' : 'var(--player-color)';
                    return (
                      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text2)' }}>
                        {daily.claimedBig ? (
                          <div style={{ color: '#4ceb70', marginBottom: 6 }}>
                            ✓ Big bonus claimed (+{daily.claimedBig} <CoinIcon size={12} />) — extra wins with 2+ Heroes now give <b>+{daily?.betraege?.wiederholung ?? 5} <CoinIcon size={12} /></b> each.
                          </div>
                        ) : (
                          <div style={{ marginBottom: 6 }}>Big bonus still available.</div>
                        )}
                        <div>Time remaining: <span style={{ color: timerColor, fontWeight: 700 }}>{tStr}</span></div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 20, fontSize: 13 }}>
                  No active daily challenge. Close and re-open to roll a new one.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Puzzle Browser Modal ── */}
      {puzzleBrowserOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={(e) => { if (e.target === e.currentTarget) setPuzzleBrowserOpen(false); }}>
          <div className="menu-popup-dither pp-fenster" style={{ background: 'var(--bg2)', width: 420, maxHeight: '80vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div className="pp-fenster-kopf" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', position: 'relative' }}>
              <h3 className="orbit-font title-outline" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)', margin: 0, whiteSpace: 'nowrap', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>PUZZLE LIBRARY</h3>
              <button className="btn" onClick={() => setPuzzleBrowserOpen(false)} style={{ padding: '2px 10px', fontSize: 10 }}>✕</button>
            </div>
            {scFloat && (
              <div key={scFloat.id} className="sc-float-reward" onAnimationEnd={() => setScFloat(null)}>
                <span>+{scFloat.amount}</span>
                <img src="/data/sc.png" alt="SC" style={{ width: 22, height: 22, imageRendering: 'pixelated' }} draggable={false} />
              </div>
            )}
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px 20px 20px' }}>
              {puzzleList === null ? (
                <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 30, fontSize: 13 }}>Loading puzzles...</div>
              ) : puzzleList.length === 0 ? (
                <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 30, fontSize: 13 }}>No puzzles available yet.</div>
              ) : (
                ['easy', 'medium', 'hard', 'impossible'].map(diff => {
                  const puzzles = puzzleList.filter(p => p.difficulty === diff);
                  if (puzzles.length === 0) return null;
                  const diffColors = { easy: '#4ceb70', medium: '#f9ac20', hard: '#f03232', impossible: '#a952ff' };
                  // v1402: Betrag kommt vom Server (Anzeige = Auszahlung).
                  const scReward = { [diff]: puzzles[0]?.scBetrag ?? 0 };
                  return (
                    <div key={diff} style={{ marginBottom: 16 }}>
                      <div className="orbit-font" style={{ fontSize: 14, fontWeight: 800, color: diffColors[diff], letterSpacing: 2, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {diff.toUpperCase()}
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', letterSpacing: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}>({scReward[diff]} <CoinIcon size={15} />)</span>
                      </div>
                      {puzzles.map(p => (
                        <button key={p.puzzleId} className="btn" onClick={() => startPuzzleAttempt(p)}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 12px', fontSize: 13, marginBottom: 3, borderColor: diffColors[diff] + '44', color: 'var(--text1)', textAlign: 'left', justifyContent: 'flex-start' }}>
                          <span style={{ color: p.completed ? '#4ceb70' : 'var(--bg4)', fontSize: 16, width: 20, textAlign: 'center' }}>{p.completed ? '✓' : '○'}</span>
                          <span style={{ flex: 1 }}>{p.name}</span>
                          {p.completed && <span style={{ fontSize: 9, color: 'var(--text2)' }}>CLEARED</span>}
                        </button>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Tutorial Browser (How to Play) ── */}
      {tutorialBrowserOpen && (
        <TutorialBrowserModal
          tutorialList={tutorialList}
          onClose={() => setTutorialBrowserOpen(false)}
          onStart={startTutorialAttempt}
          onViewRules={() => { setTutorialBrowserOpen(false); setScreen('rules'); }}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  PROFILE SCREEN
// ═══════════════════════════════════════════

const RANK_TIERS = [
  { name: 'BRONZE',       min: 0,    color: '#be680e', glow: 'rgba(190,104,14,.5)',  icon: '⬡' },
  { name: 'SILVER',       min: 1200, color: '#b9b9b9', glow: 'rgba(185,185,185,.5)', icon: '⬡' },
  { name: 'GOLD',         min: 1400, color: '#fad54a', glow: 'rgba(250,213,74,.5)',    icon: '⬡' },
  { name: 'PLATINUM',     min: 1600, color: '#b6eff7', glow: 'rgba(182,239,247,.5)', icon: '◈' },
  { name: 'DIAMOND',      min: 1800, color: '#b6eff7', glow: 'rgba(182,239,247,.6)', icon: '◆' },
  { name: 'MASTER',       min: 2000, color: '#fb1ea9', glow: 'rgba(251,30,169,.5)',   icon: '✦' },
  { name: 'GRANDMASTER',  min: 2200, color: '#ff8b1a', glow: 'rgba(255,139,26,.6)',    icon: '♛' },
];

function getRank(elo) {
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (elo >= RANK_TIERS[i].min) return RANK_TIERS[i];
  }
  return RANK_TIERS[0];
}

// v1464: Schalter in der Optik von „Play Animations" (Pille mit Knopf),
// für alle Einstellungen im Profil. `gesperrt`: ausgegraut, nicht bedienbar
// (Dynamic Heroes ohne Display Heroes). Erklärung als Hover-Tooltip.
// Pixelart-Schalter: eingekerbter Block mit eckigem Knopf, der in ganzen Schritten springt; ON/OFF steht als Pixelschrift auf der freien Seite.
function PixelSchalter({ an }) {
  return (
    <span className={'pp-schalter' + (an ? ' pp-schalter-an' : '')} aria-hidden="true">
      <span className="pp-schalter-bahn">
        <span className="pp-schalter-text">{an ? 'ON' : 'OFF'}</span>
        <span className="pp-schalter-knopf" />
      </span>
    </span>
  );
}

function ProfilSchalter({ an, gesperrt, onToggle, label, tipp, zeigeTipp, versteckeTipp }) {
  const klick = () => { if (!gesperrt) onToggle(); };
  return (
    <div className={'profile-schalter' + (gesperrt ? ' profile-schalter-aus' : '')}
      onMouseEnter={e => tipp && zeigeTipp && zeigeTipp(e, tipp)}
      onMouseLeave={() => versteckeTipp && versteckeTipp()}
      onClick={klick} role="switch" aria-checked={!!an} aria-disabled={!!gesperrt}>
      <PixelSchalter an={!!an} />
      <span>{label}</span>
    </div>
  );
}

// ═══════════════════════════════════════════
//  PROFIL → SKINS
//  Zwei Untermenüs: (1) alle Helden als Idle-Animation, Helden mit freigeschaltetem
//  Skin vorn, der Rest leicht ausgegraut, je Gruppe alphabetisch nach dem Namen
//  OHNE Titel (`heroDisplayName`); gezeigt wird die Basis-Figur oder der aktuell
//  gewählte Skin. (2) Klick auf einen Helden mit Skins → Basis oder beliebig viele
//  freigeschaltete Skins. Die Auswahl liegt im Profil (`heroSkins`) und gilt als
//  Standard für alle Decks ohne eigenen Skin für diesen Helden.
// ═══════════════════════════════════════════
const PpIdleAnims = (() => {
  let liste = null, laedt = null;
  const slug = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const ladeListe = () => {
    if (!laedt) laedt = fetch('/api/hero-animations', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { liste = (d && d.animations) || {}; return liste; })
      .catch(() => { laedt = null; return {}; });
    return laedt;
  };
  return { slug, ladeListe, meta: (name) => (liste ? liste[slug(name)] || null : null) };
})();

/**
 * Deckende Fläche (Alpha ≥ 40) über ALLE Frames eines Sheets, in Frame-Koordinaten.
 * Dient dazu, jede Figur auf ihre sichtbaren Pixel zu beschneiden: so stehen alle
 * mittig und werden (ganzzahlig) gleich groß in die Box eingepasst, egal wie viel
 * Leerraum der jeweilige Frame hat.
 */
const PP_IDLE_SCALE = 3;
const ppIdleBoxen = new Map();
function ppIdleBox(m) {
  if (!ppIdleBoxen.has(m.sheetUrl)) {
    ppIdleBoxen.set(m.sheetUrl, new Promise((fertig) => {
      const rueckfall = { x0: 0, y0: 0, x1: m.frameWidth, y1: m.frameHeight };
      const img = new Image();
      img.onload = () => {
        try {
          const w = img.naturalWidth, h = img.naturalHeight, fw = m.frameWidth, fh = m.frameHeight;
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0);
          const d = ctx.getImageData(0, 0, w, h).data;
          const vertikal = m.layout === 'vertical';
          let x0 = fw, y0 = fh, x1 = 0, y1 = 0;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] < 40) continue;
            const lx = vertikal ? x : x % fw, ly = vertikal ? y % fh : y;
            if (lx < x0) x0 = lx; if (lx >= x1) x1 = lx + 1;
            if (ly < y0) y0 = ly; if (ly >= y1) y1 = ly + 1;
          }
          if (!(x1 > x0 && y1 > y0)) return fertig(rueckfall);
          // Gesichtsmitte aus Frame 0 (Ruhepose; über alle Frames würden springende
          // Figuren wie Bubbles den Rahmen verzerren): Schwerpunkt der deckenden Pixel
          // im obersten Drittel der Figur — Rückfall, falls das Sheet kein `faceX` hat.
          let f0x0 = fw, f0y0 = fh, f0x1 = 0, f0y1 = 0;
          const im0 = (x, y) => (vertikal ? (y < fh) : (x < fw));
          for (let y = 0; y < (vertikal ? fh : h); y++) for (let x = 0; x < (vertikal ? w : fw); x++) {
            if (d[(y * w + x) * 4 + 3] < 160) continue;
            if (x < f0x0) f0x0 = x; if (x >= f0x1) f0x1 = x + 1;
            if (y < f0y0) f0y0 = y; if (y >= f0y1) f0y1 = y + 1;
          }
          if (!(f0x1 > f0x0)) { f0x0 = x0; f0x1 = x1; f0y0 = y0; f0y1 = y1; }
          // Kopfzeile: erste Zeile, die breit genug für einen Körper ist (≥ 25 % der breitesten
          // Zeile, mind. 5 Pixel) — dünne Spitzen (Stäbe, Hörner, Flügelenden) zählen nicht als „oben".
          const zeilen = [];
          for (let y = f0y0; y < f0y1; y++) {
            let z = 0;
            for (let x = f0x0; x < f0x1; x++) if (d[(y * w + x) * 4 + 3] >= 160) z++;
            zeilen.push(z);
          }
          const schwelle = Math.max(5, Math.max(...zeilen) * 0.25);
          let kopfZ = f0y0;
          for (let i = 0; i < zeilen.length; i++) { if (zeilen[i] >= schwelle) { kopfZ = f0y0 + i; break; } }
          let sum = 0, cnt = 0;
          for (let y = kopfZ; y < Math.min(f0y1, kopfZ + 8); y++) for (let x = f0x0; x < f0x1; x++) {
            if (d[(y * w + x) * 4 + 3] >= 160) { sum += x + 0.5; cnt++; }
          }
          fertig({ x0, y0, x1, y1, fx: cnt ? sum / cnt : (f0x0 + f0x1) / 2, fy: kopfZ + 4 });
        } catch { fertig(rueckfall); }
      };
      img.onerror = () => fertig(rueckfall);
      img.src = m.sheetUrl;
    }));
  }
  return ppIdleBoxen.get(m.sheetUrl);
}

/** Idle-Animation per CSS (steps) — billig genug für ein ganzes Heldenraster. */
function PpIdleSprite({ name, box = 96, grey }) {
  const [, tick] = useState(0);
  useEffect(() => { let lebt = true; PpIdleAnims.ladeListe().then(() => { if (lebt) tick(n => n + 1); }); return () => { lebt = false; }; }, []);
  const m = PpIdleAnims.meta(name);
  const [kern, setKern] = useState(null);
  useEffect(() => {
    setKern(null);
    if (!m) return;
    let lebt = true;
    ppIdleBox(m).then(k => { if (lebt) setKern(k); });
    return () => { lebt = false; };
  }, [m && m.sheetUrl]);
  const wrap = { width: box, height: box, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: grey ? 'grayscale(.6) brightness(.85)' : undefined, opacity: grey ? .85 : 1 };
  if (!m) return <div style={{ ...wrap, color: 'var(--text2)', fontSize: 10, textAlign: 'center' }}>{heroDisplayName(name)}</div>;
  if (!kern) return <div style={wrap} />;
  const fw = m.frameWidth, fh = m.frameHeight, n = m.frames;
  const vertikal = m.layout === 'vertical';
  // Überall dieselbe Pixelgröße. Passt die Figur nicht in die Box, wird auf das GESICHT
  // zentriert (`faceX` aus dem Sheet bzw. Kopf-Schwerpunkt; senkrecht liegt der Kopf im oberen
  // Drittel der Box) und der Rest abgeschnitten. Passt sie, steht sie in der Mitte.
  const scale = PP_IDLE_SCALE;
  const fenster = Math.round(box / scale);                       // Boxgröße in Sprite-Pixeln
  const bw = kern.x1 - kern.x0, bh = kern.y1 - kern.y0;
  const gesichtX = typeof m.anchorX === 'number' ? m.anchorX : typeof m.faceX === 'number' ? m.faceX : kern.fx;   // `anchorX` (ausdrücklich abweichende Mitte) hat Vorrang, wie auf dem Brett
  const gesichtY = typeof m.faceY === 'number' ? m.faceY : kern.fy;   // `faceY` (Gesichtsmitte) steht optional im Sheet-JSON, wie `faceX`
  const klemme = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // Ganzzahlige Fensterkanten, damit die Pixel scharf bleiben.
  const wx0 = Math.round(bw <= fenster ? kern.x0 - (fenster - bw) / 2 : klemme(gesichtX - fenster / 2, kern.x0, kern.x1 - fenster));
  const wy0 = Math.round(bh <= fenster ? kern.y0 - (fenster - bh) / 2 : klemme(gesichtY - fenster * 0.33, kern.y0, kern.y1 - fenster));
  const vx0 = Math.max(wx0, kern.x0), vx1 = Math.min(wx0 + fenster, kern.x1);
  const vy0 = Math.max(wy0, kern.y0), vy1 = Math.min(wy0 + fenster, kern.y1);
  const id = 'ppidle-' + PpIdleAnims.slug(name) + '-' + Math.round(vx0) + '-' + Math.round(vy0);
  const sx = vx0 * scale, sy = vy0 * scale;
  const ende = vertikal ? `-${sx}px -${sy + n * fh * scale}px` : `-${sx + n * fw * scale}px -${sy}px`;
  const css = `@keyframes ${id} { from { background-position: -${sx}px -${sy}px; } to { background-position: ${ende}; } }`;
  const dauer = Math.max(1, n * (m.frameMs || 90));
  return (
    <div style={{ ...wrap, position: 'relative', display: 'block' }}>
      <style>{css}</style>
      <div style={{
        position: 'absolute', left: (vx0 - wx0) * scale, top: (vy0 - wy0) * scale,
        width: (vx1 - vx0) * scale, height: (vy1 - vy0) * scale, imageRendering: 'pixelated',
        backgroundRepeat: 'no-repeat',
        backgroundImage: `url("${m.sheetUrl}")`,
        backgroundSize: vertikal ? `${fw * scale}px ${n * fh * scale}px` : `${n * fw * scale}px ${fh * scale}px`,
        animation: `${id} ${dauer}ms steps(${n}) infinite`,
      }} />
    </div>
  );
}

function ProfileSkinMenus({ ownedSkins, selected, onSelect, onClose }) {
  const [hero, setHero] = useState(null);   // Held, dessen Skins gerade gewählt werden
  const heroes = useMemo(() => {
    const own = new Set(ownedSkins);
    const alle = (ALL_CARDS || []).filter(c => c.cardType === 'Hero');
    const mitSkin = (c) => (SKINS_DB[c.name] || []).some(sk => own.has(sk));
    const cmp = (a, b) => heroDisplayName(a.name).localeCompare(heroDisplayName(b.name)) || a.name.localeCompare(b.name);
    return [...alle.filter(mitSkin).sort(cmp), ...alle.filter(c => !mitSkin(c)).sort(cmp)];
  }, [ownedSkins]);
  const hatSkins = (name) => (SKINS_DB[name] || []).filter(sk => ownedSkins.includes(sk));

  useEffect(() => {
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      if (hero) setHero(null); else onClose();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [hero, onClose]);

  const fenster = (titel, zurueck, inhalt, z) => (
    <div className="modal-overlay" style={{ zIndex: z }} onClick={e => { if (e.target === e.currentTarget) zurueck(); }}>
      <div className="modal" style={{ maxWidth: 760, width: '92vw', maxHeight: '82vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
          <h3 className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', flex: 1 }}>{titel}</h3>
          <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} onClick={zurueck}>{hero && z > 1000 ? '← BACK' : '✕ CLOSE'}</button>
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>{inhalt}</div>
      </div>
    </div>
  );

  const hauptmenue = fenster('SKINS', onClose, (
    <>
      <div style={{ fontSize: 11, color: 'var(--text2)', textAlign: 'center', marginBottom: 12 }}>
        Pick a Hero to choose which skin they wear. Heroes with unlocked skins come first.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 10, padding: 4 }}>
        {heroes.map(c => {
          const eigene = hatSkins(c.name);
          const aktiv = selected[c.name] && eigene.includes(selected[c.name]) ? selected[c.name] : null;
          const anzeige = aktiv || c.name;
          return (
            <div key={c.name} role="button" tabIndex={0}
              className={'profile-cb-gallery-item' + (aktiv ? ' active' : '')}
              style={{ alignItems: 'center', cursor: eigene.length ? 'pointer' : 'default', padding: 6 }}
              onClick={() => { if (eigene.length) setHero(c.name); }}
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && eigene.length) { e.preventDefault(); setHero(c.name); } }}
              title={c.name}>
              <PpIdleSprite name={anzeige} box={96} grey={!eigene.length} />
              <div className="profile-cb-gallery-label" style={{ opacity: eigene.length ? 1 : .7 }}>{heroDisplayName(c.name)}</div>
            </div>
          );
        })}
      </div>
    </>
  ), 1000);

  if (!hero) return hauptmenue;
  const optionen = [null, ...hatSkins(hero)];
  const aktuell = selected[hero] || null;
  return (
    <>
      {hauptmenue}
      {fenster('SKIN — ' + heroDisplayName(hero).toUpperCase(), () => setHero(null), (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10, padding: 4 }}>
          {optionen.map(sk => (
            <div key={sk || 'base'} role="button" tabIndex={0}
              className={'profile-cb-gallery-item' + ((aktuell || null) === sk ? ' active' : '')}
              style={{ alignItems: 'center', padding: 6 }}
              onClick={() => { onSelect(hero, sk); setHero(null); }}>
              <PpIdleSprite name={sk || hero} box={112} />
              <div className="profile-cb-gallery-label">{sk || 'Base'}</div>
            </div>
          ))}
        </div>
      ), 1100)}
    </>
  );
}

// ═══════════════════════════════════════════
//  DISCORD VERKNÜPFEN (MoniaBot)
//  Der Spieler erzeugt hier einen Einmalcode und tippt im Discord `!link CODE`. Damit bekommt er
//  Rang-/Erfolgsrollen und kann !sc / !daily nutzen. Ohne BOT_SECRET am Server (kein Bot) und für Gäste bleibt der Block unsichtbar.
//  Sitzt als Zeile im Fenster „Email & Recovery“ (die Profilseite soll auf einen Bildschirm passen).
// ═══════════════════════════════════════════
function DiscordLinkRow({ isGuest }) {
  const [status, setStatus] = useState(null);       // { linked, enabled }
  const [code, setCode] = useState(null);           // { code, expiresInSec }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try { setStatus(await api('/discord/status')); } catch { setStatus({ enabled: false }); }
  };
  useEffect(() => { load(); }, []);
  // Ist der Code eingelöst, zeigt gelegentliches Nachfragen „Verknüpft“ an; nach Ablauf verschwindet der Code.
  useEffect(() => {
    if (!code) return undefined;
    const t = setInterval(async () => {
      try { const st = await api('/discord/status'); if (st.linked) { setStatus(st); setCode(null); } } catch {}
    }, 4000);
    const expire = setTimeout(() => setCode(null), code.expiresInSec * 1000);
    return () => { clearInterval(t); clearTimeout(expire); };
  }, [code]);

  if (!status || !status.enabled || isGuest) return null;

  const makeCode = async () => {
    setBusy(true); setError('');
    try { setCode(await api('/discord/link-code', { method: 'POST' })); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };
  const unlink = async () => {
    setBusy(true); setError('');
    try { await api('/discord/unlink', { method: 'POST' }); setCode(null); await load(); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <div style={{ borderTop: '1px solid var(--bg4)', marginTop: 12, paddingTop: 10 }}>
      <div className="profile-section-label">DISCORD</div>
      {status.linked ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--success)', border: '1px solid var(--success)', borderRadius: 4, padding: '1px 6px' }}>LINKED</span>
          <span style={{ fontSize: 10, color: 'var(--text2)' }}>Rank roles follow your Elo. Try !sc and !daily on the server.</span>
          <button className="btn" style={{ padding: '6px 14px', fontSize: 10, marginLeft: 'auto' }} onClick={unlink} disabled={busy}>UNLINK</button>
        </div>
      ) : code ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, color: 'var(--text2)' }}>Type in the Discord server:</span>
          <span style={{ fontSize: 16, letterSpacing: 2, color: 'var(--text)', userSelect: 'all', cursor: 'text' }}>!link {code.code}</span>
          <span style={{ fontSize: 10, color: 'var(--text2)', marginLeft: 'auto' }}>valid {Math.round(code.expiresInSec / 60)} min</span>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, color: 'var(--text2)' }}>Get rank roles and use !sc / !daily on the server.</span>
          <button className="btn" style={{ padding: '6px 14px', fontSize: 10, marginLeft: 'auto', whiteSpace: 'nowrap' }} onClick={makeCode} disabled={busy}>LINK DISCORD</button>
        </div>
      )}
      {error && <div style={{ fontSize: 10, color: 'var(--danger, #e94e53)', marginTop: 6 }}>{error}</div>}
    </div>
  );
}

function ProfileScreen() {
  const { user, setUser, setScreen, notify, setBgmMode } = useContext(AppContext);
  const [color, setColor] = useState(user.color || '#66b6ff');
  const [avatar, setAvatar] = useState(user.avatar);
  const [cardback, setCardback] = useState(user.cardback);
  const [victoryMsg, setVictoryMsg] = useState(user.victoryMsg || '');
  const [defeatMsg, setDefeatMsg] = useState(user.defeatMsg || '');
  const [saving, setSaving] = useState(false);

  // Name editor — inline rename with live availability feedback.
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user.username);
  // null = idle, 'checking', or { available: bool, reason: string }
  const [nameStatus, setNameStatus] = useState(null);
  const [savingName, setSavingName] = useState(false);

  // Password change
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  // Email & recovery
  const [emailInput, setEmailInput] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailStage, setEmailStage] = useState('idle'); // 'idle' | 'code'
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailEditing, setEmailEditing] = useState(false);
  const [emailPw, setEmailPw] = useState('');   // aktuelles Passwort: nötig, um eine bestehende E-Mail zu ersetzen

  const requestEmailCode = async () => {
    if (!emailInput.trim()) { notify('Enter an email address', 'error'); return; }
    setEmailBusy(true);
    try {
      const data = await api('/profile/email/request', { method: 'POST', body: JSON.stringify({ email: emailInput.trim(), currentPassword: emailPw }) });
      setEmailInput(data.email); setEmailStage('code'); setEmailCode('');
      notify('Verification code sent — check your inbox.', 'success');
    } catch (e) { notify(e.message, 'error'); }
    setEmailBusy(false);
  };
  const confirmEmailCode = async () => {
    if (!emailCode.trim()) { notify('Enter the code from your email', 'error'); return; }
    setEmailBusy(true);
    try {
      const data = await api('/profile/email/confirm', { method: 'POST', body: JSON.stringify({ email: emailInput.trim(), code: emailCode.trim() }) });
      setUser(data.user);
      setEmailStage('idle'); setEmailEditing(false); setEmailCode(''); setEmailInput(''); setEmailPw('');
      notify('Email verified!', 'success');
    } catch (e) { notify(e.message, 'error'); }
    setEmailBusy(false);
  };

  // Sleeve gallery (was cardback gallery)
  const [showSleeveGallery, setShowSleeveGallery] = useState(false);
  const [uploadedCardbacks, setUploadedCardbacks] = useState([]);
  const [ownedSleeves, setOwnedSleeves] = useState([]);
  const [sleeveNames, setSleeveNames] = useState({});
  const [frameDupes, setFrameDupes] = useState({ avatar: {}, sleeve: {}, skin: {} });   // Rang-Rahmen (Duplikate) je Item

  // Battle-Track: gewählter Kampf-Track (der Gegner hört ihn). Allgemeine
  // Tracks stehen offen, CPU-Themen werden nach 10 Siegen gegen die CPU frei.
  const [showTrackGallery, setShowTrackGallery] = useState(false);
  const [trackData, setTrackData] = useState(null);
  const [previewTrack, setPreviewTrack] = useState(null);
  const previewActive = useRef(false);
  const loadTracks = useCallback(() => {
    api('/battle-tracks').then(setTrackData).catch(() => {});
  }, []);
  useEffect(() => { loadTracks(); }, [loadTracks]);
  // Vorhören läuft über den Musik-Manager (Lautstärke, Ducking, lückenloser Loop);
  // beim Schließen bzw. Verlassen des Profils zurück zur Menümusik.
  const stopTrackPreview = useCallback(() => {
    if (!previewActive.current) return;
    previewActive.current = false;
    setPreviewTrack(null);
    if (setBgmMode) setBgmMode('menu');
  }, [setBgmMode]);
  useEffect(() => () => { if (previewActive.current && setBgmMode) setBgmMode('menu'); }, [setBgmMode]);
  const togglePreview = (id) => {
    if (previewTrack === id) { stopTrackPreview(); return; }
    previewActive.current = true;
    setPreviewTrack(id);
    if (setBgmMode) setBgmMode('battle:' + id);
  };
  // Das Vorhören läuft beim Schließen weiter (bis man es manuell ändert oder das Profil verlässt).
  const closeTrackGallery = () => { setShowTrackGallery(false); };
  const selectBattleTrack = async (id) => {
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({ battleTrack: id }) });
      setUser(data.user);
      setTrackData(d => d ? { ...d, selected: id } : d);
      notify(id ? 'Battle track selected!' : 'Default battle track selected.', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };
  const battleTrackName = (id) => {
    if (!id) return 'Default';
    const found = trackData && (trackData.generic.find(g => g.id === id) || trackData.themes.find(t => t.id === id));
    if (found) return found.name;
    const cpu = trackData && trackData.cpu.find(c => c.id === id);
    if (cpu) return cpu.title || (heroDisplayName(cpu.name) + "'s Theme");
    const m = /^battle(\d+)$/.exec(id);
    return m ? 'Battle ' + m[1] : id;
  };

  // Avatar gallery
  const [showAvatarGallery, setShowAvatarGallery] = useState(false);
  const [standardAvatars, setStandardAvatars] = useState([]);
  const [ownedAvatars, setOwnedAvatars] = useState([]);
  const [avatarNames, setAvatarNames] = useState({}); // Gegner-Avatare tragen Namen (cpu-avatars.js)
  // Namens-Tooltip der Avatar-Auswahl: schwebt als eigenes Element am Seitenrand (Portal), damit lange Namen an den
  // Außenkanten nicht vom scrollbaren Rahmen der Auswahl abgeschnitten werden.
  const [avatarTip, setAvatarTip] = useState(null); // { text, cx, top, above } | null
  const avatarTipProps = (text) => {
    const zeige = (e) => { const r = e.currentTarget.getBoundingClientRect(); setAvatarTip({ text, cx: r.left + r.width / 2, top: r.bottom + 4, above: r.top - 4 }); };
    return { 'aria-label': text, onMouseEnter: zeige, onFocus: zeige, onMouseLeave: () => setAvatarTip(null), onBlur: () => setAvatarTip(null) };
  };

  // Board gallery
  const [showBoardGallery, setShowBoardGallery] = useState(false);
  const [board, setBoard] = useState(user.board || null);
  const [ownedBoards, setOwnedBoards] = useState([]);

  // Top heroes
  const [topHeroes, setTopHeroes] = useState([]);
  const [showSkinMenu, setShowSkinMenu] = useState(false);
  const [ownedSkinIds, setOwnedSkinIds] = useState([]);
  const [heroTip, setHeroTip] = useState(null);   // { card, imageUrl } der gehoverten Top-Heldenkarte

  // Play Animations toggle. The flag is stored as 0/1 on the user
  // record, with `null`/missing treated as enabled. The battle client
  // reads this on game start and gates every animation + transition
  // when off.
  const [playAnimations, setPlayAnimations] = useState(user.play_animations == null ? true : !!user.play_animations);
  // Screen Shake & Flash (app-fx-67.jsx): nur dieses Gerät (Browserspeicher), kein Serverfeld.
  const [screenShake, setScreenShake] = useState(() => (window.ppFx67WackelnOption ? window.ppFx67WackelnOption() : true));
  // v1463: animierte Helden (Display Heroes) und ihr Einklappen während
  // Zielwahl-Dialogen (Dynamic Heroes). Fehlt der Wert, gelten beide als an;
  // ohne Display gibt es kein Dynamic.
  const [displayHeroes, setDisplayHeroes] = useState(user.display_heroes == null ? true : !!user.display_heroes);
  const [displayCreatures, setDisplayCreatures] = useState(
    (user.display_heroes == null ? true : !!user.display_heroes) && (user.display_creatures == null ? true : !!user.display_creatures));
  const [dynamicHeroes, setDynamicHeroes] = useState(
    (user.display_heroes == null ? true : !!user.display_heroes) && (user.dynamic_heroes == null ? true : !!user.dynamic_heroes));

  // Dirty tracking — compare against original user values
  const isDirty = color !== (user.color || '#66b6ff')
    || avatar !== user.avatar
    || cardback !== user.cardback
    || victoryMsg !== (user.victoryMsg || '')
    || defeatMsg !== (user.defeatMsg || '');

  const rank = getRank(user.elo || 1000);
  const wins = user.wins || 0;
  const losses = user.losses || 0;
  const gamesPlayed = wins + losses;
  const winRate = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;
  const memberSince = user.created_at ? new Date(user.created_at * 1000).toLocaleDateString(window.ppLocale ? window.ppLocale() : 'en-US', { year: 'numeric', month: 'short' }) : '—';

  // Next rank progress
  const nextRank = RANK_TIERS.find(r => r.min > (user.elo || 1000));
  const prevMin = rank.min;
  const nextMin = nextRank ? nextRank.min : rank.min;
  const eloProgress = nextRank ? Math.min(100, Math.round(((user.elo - prevMin) / (nextMin - prevMin)) * 100)) : 100;

  useEffect(() => {
    api('/profile/hero-stats').then(d => setTopHeroes(d.heroes || [])).catch(() => {});
    loadCardbackGallery();
    // Load standard avatars and owned shop items
    api('/profile/standard-avatars').then(d => setStandardAvatars(d.avatars || [])).catch(() => {});
    api('/shop/owned').then(d => {
      setOwnedAvatars(d.owned?.avatar || []);
      setAvatarNames(d.names?.avatar || {});
      setOwnedSleeves(d.owned?.sleeve || []);
      setSleeveNames(d.names?.sleeve || {});
      setOwnedBoards(d.owned?.board || []);
      setOwnedSkinIds(d.owned?.skin || []);
      setFrameDupes({ avatar: {}, sleeve: {}, skin: {}, ...(d.dupes || {}) });
    }).catch(() => {});
  }, []);
  const selectHeroSkin = async (hero, skin) => {
    const next = { ...(user.heroSkins || {}) };
    if (skin) next[hero] = skin; else delete next[hero];
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({ heroSkins: next }) });
      setUser(data.user);
    } catch (e) { notify(e.message, 'error'); }
  };

  // Intercept Escape to close gallery modals
  useEffect(() => {
    if (!showSleeveGallery && !showAvatarGallery && !showBoardGallery) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        setShowSleeveGallery(false);
        setShowAvatarGallery(false);
        setShowBoardGallery(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [showSleeveGallery, showAvatarGallery, showBoardGallery]);

  // Default avatar to first available if none set
  useEffect(() => {
    if (!avatar && standardAvatars.length > 0) {
      setAvatar('/avatars/' + encodeURIComponent(standardAvatars[0]));
    }
  }, [standardAvatars]);

  const loadCardbackGallery = async () => {
    try {
      const data = await api('/profile/cardbacks');
      setUploadedCardbacks(data.cardbacks || []);
    } catch {}
  };

  const handleAvatar = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      try {
        const res = await fetch('/api/profile/avatar', {
          method: 'POST', body: JSON.stringify({ avatar: dataUrl }),
          headers: { 'Content-Type': 'application/json', ...(window.AUTH_TOKEN ? { 'x-auth-token': window.AUTH_TOKEN } : {}) }
        });
        const data = await res.json();
        if (data.avatar) { setAvatar(data.avatar); setUser(u => ({ ...u, avatar: data.avatar })); notify('Avatar uploaded!', 'success'); }
      } catch (e) { notify(e.message, 'error'); }
    };
    reader.readAsDataURL(file);
  };

  const handleCardbackUpload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      img.onload = async () => {
        const ratio = img.width / img.height;
        const target = 750 / 1050;
        if (Math.abs(ratio - target) > 0.02) {
          notify('Cardback must have a 750×1050 ratio!', 'error');
          return;
        }
        try {
          const res = await fetch('/api/profile/cardback', {
            method: 'POST', body: JSON.stringify({ cardback: dataUrl }),
            headers: { 'Content-Type': 'application/json', ...(window.AUTH_TOKEN ? { 'x-auth-token': window.AUTH_TOKEN } : {}) }
          });
          const data = await res.json();
          if (data.cardback) {
            setUploadedCardbacks(prev => [...prev, data.cardback]);
            setCardback(data.cardback);
            setUser(u => ({ ...u, cardback: data.cardback }));
            notify('Cardback uploaded!', 'success');
          }
        } catch (err) { notify(err.message, 'error'); }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Debounced live availability check while the name editor is open. The
  // server is authoritative; we short-circuit the obvious cases (unchanged /
  // too short / too long) locally to avoid needless requests.
  useEffect(() => {
    if (!editingName) return;
    const trimmed = nameInput.trim();
    if (trimmed === user.username) { setNameStatus({ available: false, reason: 'This is your current name', unchanged: true }); return; }
    if (trimmed.length < 3) { setNameStatus({ available: false, reason: 'Too short (3+ characters)' }); return; }
    if (trimmed.length > 10) { setNameStatus({ available: false, reason: 'Too long (max 10 characters)' }); return; }
    setNameStatus('checking');
    const t = setTimeout(async () => {
      try {
        const data = await api('/profile/check-username?name=' + encodeURIComponent(trimmed));
        setNameStatus(data);
      } catch (e) { setNameStatus({ available: false, reason: 'Could not check name' }); }
    }, 350);
    return () => clearTimeout(t);
  }, [nameInput, editingName, user.username]);

  // Saveable only once the server confirms the (changed) name is free.
  const canSaveName = !savingName && nameStatus && nameStatus !== 'checking' && nameStatus.available === true;

  const startNameEdit = () => { setNameInput(user.username); setNameStatus(null); setEditingName(true); };
  const cancelNameEdit = () => { setEditingName(false); setNameInput(user.username); setNameStatus(null); };
  const saveName = async () => {
    if (!canSaveName) return;
    setSavingName(true);
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({ username: nameInput.trim() }) });
      setUser(data.user);
      setEditingName(false);
      // Refresh the live socket's cached identity so lobby/chat/new games
      // pick up the new name immediately (no relog needed).
      if (typeof socket !== 'undefined' && socket) socket.emit('refresh_identity');
      notify('Name updated!', 'success');
    } catch (e) { notify(e.message, 'error'); setNameStatus({ available: false, reason: e.message }); }
    setSavingName(false);
  };

  const save = async () => {
    // Client-side profanity guard mirrors the server's reject — just gives
    // faster feedback. The server stays the authoritative gate.
    const cp = window.containsProfanity;
    if (cp && cp(victoryMsg)) { notify('Victory Message: please remove inappropriate language.', 'error'); return; }
    if (cp && cp(defeatMsg)) { notify('Defeat Message: please remove inappropriate language.', 'error'); return; }
    setSaving(true);
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({ color, avatar, cardback, victoryMsg, defeatMsg }) });
      setUser(data.user);
      notify('Profile saved!', 'success');
    } catch (e) { notify(e.message, 'error'); }
    setSaving(false);
  };

  // Quick-save a single field without touching other unsaved edits
  const quickSaveAvatar = async (newAvatar) => {
    setAvatar(newAvatar);
    setShowAvatarGallery(false);
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({
        color: user.color || '#66b6ff', avatar: newAvatar, cardback: user.cardback, bio: user.bio || ''
      })});
      setUser(data.user);
      window.ppAvatarRankForget(user.username);   // neuer Avatar → sein Rang-Rahmen im Menü/Chat
    } catch (e) { notify(e.message, 'error'); }
  };

  const quickSaveSleeve = async (newSleeve) => {
    setCardback(newSleeve);
    if (window.playSFX) window.playSFX('shuffle');   // Sleeve gewechselt
    setShowSleeveGallery(false);
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({
        color: user.color || '#66b6ff', avatar: user.avatar, cardback: newSleeve, bio: user.bio || ''
      })});
      setUser(data.user);
    } catch (e) { notify(e.message, 'error'); }
  };

  const quickSaveBoard = async (newBoard) => {
    setBoard(newBoard);
    setShowBoardGallery(false);
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({
        color: user.color || '#66b6ff', avatar: user.avatar, cardback: user.cardback, bio: user.bio || '', board: newBoard
      })});
      setUser(data.user);
    } catch (e) { notify(e.message, 'error'); }
  };

  const changePassword = async () => {
    if (!oldPw || !newPw) { notify('Fill in all password fields', 'error'); return; }
    if (newPw !== confirmPw) { notify('New passwords do not match', 'error'); return; }
    if (newPw.length < 8) { notify('New password must be 8+ characters', 'error'); return; }
    setPwSaving(true);
    try {
      await api('/profile/password', { method: 'POST', body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw }) });
      notify('Password changed!', 'success');
      setOldPw(''); setNewPw(''); setConfirmPw('');
    } catch (e) { notify(e.message, 'error'); }
    setPwSaving(false);
  };

  const togglePlayAnimations = async () => {
    const newVal = !playAnimations;
    setPlayAnimations(newVal);
    try {
      const data = await api('/profile/play-animations', { method: 'PUT', body: JSON.stringify({ play_animations: newVal }) });
      setUser(data.user);
    } catch (e) { notify(e.message, 'error'); setPlayAnimations(!newVal); }
  };

  // `kreaturen` (Display Creatures): Unteroption wie Dynamic; ohne Angabe bleibt die Wahl stehen, beim EINSCHALTEN von Display Heroes gehen beide Unteroptionen mit an.
  const saveHeroDisplay = async (display, dynamic, kreaturen = displayCreatures) => {
    const vorher = [displayHeroes, dynamicHeroes, displayCreatures];
    const dyn = display && dynamic, kre = display && kreaturen;
    setDisplayHeroes(display); setDynamicHeroes(dyn); setDisplayCreatures(kre);
    try {
      const data = await api('/profile/hero-display', { method: 'PUT', body: JSON.stringify({ display_heroes: display, dynamic_heroes: dyn, display_creatures: kre }) });
      setUser(data.user);
    } catch (e) { notify(e.message, 'error'); setDisplayHeroes(vorher[0]); setDynamicHeroes(vorher[1]); setDisplayCreatures(vorher[2]); }
  };
  const GameTooltipProfil = window.GameTooltip;
  const zeigeTipp = (e, text) => window.showGameTooltip && window.showGameTooltip(e, text);
  const versteckeTipp = () => window.hideGameTooltip && window.hideGameTooltip();

  // Build card image URL for deck wall
  const getCardImage = (cardName) => {
    if (!cardName || !AVAILABLE_MAP[cardName]) return null;
    return '/cards/' + AVAILABLE_MAP[cardName];
  };

  // Rang-Rahmen (Duplikate aus dem Gacha) der gewählten Items; FramedImg backt den Rahmen ins Bild
  const avatarDupes = (url) => frameDupes.avatar[window.ppShopIdOfUrl(url, 'avatars')] || 0;
  const sleeveDupes = (url) => frameDupes.sleeve[window.ppShopIdOfUrl(url, 'sleeves')] || 0;
  window.ppSkinRanksSet(user.heroSkins, frameDupes.skin);   // Top-Helden: Skin-Karten mit Rahmen

  // Display URL for current cardback (show default if none selected)
  const displayCardback = cardback || '/cardback.png';

  return (
    <div className="screen-full" style={{ background: 'linear-gradient(180deg, #08060c 0%, #12101f 40%, #08060c 100%)' }}>
      <div className="top-bar">
        <button className="btn" onClick={() => setScreen('menu')}>← BACK</button>
        <h2 className="orbit-font" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)' }}>PLAYER PROFILE</h2>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 10, color: 'var(--text2)' }}>Member since {memberSince}</div>
        <VolumeControl />
      </div>

      <div className="profile-layout animate-in" style={{ '--rank-color': rank.color, '--rank-glow': rank.glow }}>

        {/* ═══ LEFT COLUMN — PLAYER IDENTITY ═══ */}
        <div className="profile-identity-col">
          <div className="profile-identity-panel pp-fenster pp-fenster-flach">

            {/* Avatar frame */}
            <div className="profile-hero-area">
              {/* role="button": der globale Klick-Sound (app-shared.jsx) hört auf Knöpfe und [role="button"] */}
              <div className="profile-avatar-frame" role="button" tabIndex={0} aria-label="Change avatar" style={{ borderColor: rank.color, boxShadow: `0 0 20px ${rank.glow}, 0 0 40px ${rank.glow}, inset 0 0 15px ${rank.glow}`, cursor: 'pointer' }}
                onClick={() => setShowAvatarGallery(true)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowAvatarGallery(true); } }}>
                <div className="profile-avatar-inner">
                  {avatar
                    ? <FramedImg src={avatar} kind="avatar" dupes={avatarDupes(avatar)} style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }} />
                    : <span style={{ fontSize: 56, opacity: 0.5 }}>👤</span>}
                </div>
                <div className="profile-avatar-upload-overlay">
                  <span>✎</span>
                </div>
              </div>

              {/* Rank badge */}
              <div className="profile-rank-badge" style={{ background: rank.color, color: '#000' }}>
                <span style={{ fontSize: 12 }}>{rank.icon}</span>
                <span className="orbit-font" style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>{rank.name}</span>
              </div>
            </div>

            {/* Username (inline editable, with live availability feedback) */}
            {!editingName ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 10 }}>
                <div className="orbit-font" style={{ fontSize: 30, fontWeight: 800, color, letterSpacing: 1, textShadow: `0 0 25px ${color}44`, textAlign: 'center' }}>
                  {window.PpTitled ? <window.PpTitled name={user.username} title={user.title} /> : user.username}
                </div>
                <button className="btn" title="Edit name" onClick={startNameEdit} style={{ padding: '3px 9px', fontSize: 13, lineHeight: 1 }}>✎</button>
              </div>
            ) : (() => {
              const checking = nameStatus === 'checking';
              const obj = (nameStatus && nameStatus !== 'checking') ? nameStatus : null;
              // Green when free, red when taken/invalid, neutral while checking
              // or when it's still the current (unchanged) name.
              const tone = (checking || !obj || obj.unchanged) ? 'var(--text2)'
                : obj.available ? 'var(--success)' : 'var(--danger)';
              return (
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                  <input data-pp-tastatur="an" className="input" value={nameInput} maxLength={10} autoFocus
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveName(); else if (e.key === 'Escape') cancelNameEdit(); }}
                    style={{ textAlign: 'center', fontSize: 22, fontWeight: 800, width: 260, color, borderColor: tone, boxShadow: `0 0 10px ${tone}33` }} />
                  <div style={{ fontSize: 12, fontWeight: 700, color: tone, minHeight: 15, letterSpacing: .5 }}>
                    {checking ? 'Checking…' : (obj ? obj.reason : '')}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-success" onClick={saveName} disabled={!canSaveName}
                      style={{ padding: '5px 16px', fontSize: 12, opacity: canSaveName ? 1 : .45 }}>
                      {savingName ? '…' : 'SAVE NAME'}
                    </button>
                    <button className="btn" onClick={cancelNameEdit} style={{ padding: '5px 16px', fontSize: 12 }}>CANCEL</button>
                  </div>
                </div>
              );
            })()}

            {/* ELO + SC display */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="orbit-font" style={{ fontSize: 22, fontWeight: 700, color: rank.color }}>{user.elo || 1000}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>ELO</span>
              </div>
              <span style={{ color: 'var(--bg4)', fontSize: 20 }}>│</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }} className="sc-icon-hover-parent">
                <div style={{ position: 'relative', cursor: 'pointer' }} className="sc-icon-wrapper">
                  <img src="/data/sc.png" style={{ width: 20, height: 20, imageRendering: 'pixelated' }} />
                  <div className="sc-icon-tooltip">
                    <img src="/data/sc.png" style={{ width: 96, height: 96, imageRendering: 'pixelated' }} />
                  </div>
                </div>
                <span className="orbit-font" style={{ fontSize: 20, fontWeight: 700, color: '#fad54a' }}>{user.sc || 0}</span>
              </div>
            </div>

            {/* ELO progress bar */}
            {nextRank && (
              <div style={{ margin: '10px 0 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: 'var(--text2)', marginBottom: 3 }}>
                  <span>{rank.name}</span>
                  <span>{nextRank.name} ({nextMin})</span>
                </div>
                <div className="profile-elo-bar">
                  <div className="profile-elo-fill" style={{ width: eloProgress + '%', ...pxHintergrund(`linear-gradient(90deg, ${rank.color}, ${nextRank.color})`, 200, 6) }} />   {/* W86u2: Dither statt stufenlosem Rangverlauf */}
                </div>
              </div>
            )}

            {/* Divider */}
            <div style={{ borderTop: '1px solid var(--bg4)', margin: 'calc(var(--pv) * 1.4) 0' }} />

            {/* In-game speech-bubble messages. Shown above your avatar to
                both players when a match ends — your Victory line if you win,
                your Defeat line if you lose. Capped at ~10 words; a basic
                profanity filter runs on save. */}
            <div>
              <div className="profile-section-label">VICTORY MESSAGE</div>
              <textarea
                className="profile-bio-input"
                value={victoryMsg}
                onChange={e => setVictoryMsg(e.target.value.slice(0, 80))}
                placeholder="Shown above your avatar when you win…"
                rows={2}
                maxLength={80}
              />
              <div style={{ textAlign: 'right', fontSize: 9, color: 'var(--text2)', marginTop: 2 }}>{victoryMsg.length}/80</div>
            </div>
            <div style={{ marginTop: 'calc(var(--pv) * 1)' }}>
              <div className="profile-section-label">DEFEAT MESSAGE</div>
              <textarea
                className="profile-bio-input"
                value={defeatMsg}
                onChange={e => setDefeatMsg(e.target.value.slice(0, 80))}
                placeholder="Shown above your avatar when you lose…"
                rows={2}
                maxLength={80}
              />
              <div style={{ textAlign: 'right', fontSize: 9, color: 'var(--text2)', marginTop: 2 }}>{defeatMsg.length}/80</div>
            </div>
            {window.PpProfileCosmetics && <div style={{ marginTop: 'calc(var(--pv) * 1)' }}><window.PpProfileCosmetics /></div>}

            {/* Save button at bottom of identity panel */}
            <div style={{ marginTop: 'auto', paddingTop: 'calc(var(--pv) * 1.2)' }}>
              <button className="btn btn-success" style={{ width: '100%', padding: 'calc(var(--pv) * 1.3) 0', fontSize: 14 }} onClick={save} disabled={saving || !isDirty}>
                {saving ? '...' : isDirty ? 'SAVE PROFILE' : 'NO CHANGES'}
              </button>
            </div>

          </div>
        </div>

        {/* ═══ RIGHT COLUMN — STATS & CUSTOMIZATION ═══ */}
        <div className="profile-right-col">

          {/* Combined: Sleeve + Battle Record + Name Color + Top Heroes */}
          <div className="profile-section profile-section-wide pp-fenster" style={{ flex: 'none' }}>
            <div style={{ display: 'flex', gap: 28, alignItems: 'stretch' }}>

              {/* Sleeve — large preview */}
              <div className="profile-sleeve-col">
                <div className="profile-cardback-preview profile-cardback-xl profile-cardback-clickable" role="button" tabIndex={0} onClick={() => setShowSleeveGallery(true)}>
                  <FramedImg src={displayCardback} kind="sleeve" dupes={sleeveDupes(cardback)} style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }} />
                  <div className="profile-cardback-hover-overlay">CHANGE</div>
                </div>
                <button className="btn" style={{ padding: '6px 16px', fontSize: 11, width: '100%' }}
                  onClick={() => setShowSleeveGallery(true)}>
                  CHANGE SLEEVE
                </button>
              </div>

              {/* Middle: stacked info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0, minWidth: 180 }}>

                {/* Battle Record */}
                <div style={{ paddingBottom: 9, borderBottom: '1px solid var(--bg4)' }}>
                  <div className="profile-section-label">BATTLE RECORD</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 15 }}>{wins}</span>
                    <span style={{ fontSize: 10, color: 'var(--text2)' }}>W</span>
                    <span style={{ color: 'var(--text2)', fontSize: 10 }}>/</span>
                    <span style={{ color: 'var(--danger)', fontWeight: 700, fontSize: 15 }}>{losses}</span>
                    <span style={{ fontSize: 10, color: 'var(--text2)' }}>L</span>
                    <span style={{ color: 'var(--bg4)', margin: '0 4px' }}>│</span>
                    <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 15 }}>{winRate}%</span>
                    <span style={{ fontSize: 10, color: 'var(--text2)' }}>Win Rate</span>
                    <span style={{ color: 'var(--bg4)', margin: '0 4px' }}>│</span>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{gamesPlayed}</span>
                    <span style={{ fontSize: 10, color: 'var(--text2)' }}>Games</span>
                  </div>
                </div>

                {/* Name Color */}
                <div style={{ paddingTop: 9, paddingBottom: 9, borderBottom: '1px solid var(--bg4)' }}>
                  <div className="profile-section-label">NAME COLOR</div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <PPColorPicker value={window.ppSnap ? window.ppSnap(color) : color} onChange={c => setColor(window.ppSnap ? window.ppSnap(c) : c)} />
                    <span style={{ color, fontWeight: 700, fontSize: 18 }}>{user.username}</span>
                    <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 4 }}>Preview</span>
                  </div>
                </div>

                {/* Battle music */}
                <div style={{ paddingTop: 9, paddingBottom: 9, borderBottom: '1px solid var(--bg4)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="profile-section-label">BATTLE MUSIC</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600, flex: 1 }}>
                      {'♪ ' + battleTrackName(user.battleTrack)}
                    </div>
                    <button className="btn" style={{ padding: '6px 16px', fontSize: 11 }}
                      onClick={() => { loadTracks(); setShowTrackGallery(true); }}>
                      CHANGE
                    </button>
                  </div>
                </div>

                {/* Skins */}
                <div style={{ paddingTop: 9, paddingBottom: 9, borderBottom: '1px solid var(--bg4)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="profile-section-label">SKINS</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600, flex: 1 }}>
                      {'🎨 ' + ownedSkinIds.length + (ownedSkinIds.length === 1 ? ' Skin' : ' Skins') + ' unlocked'}
                    </div>
                    <button className="btn" style={{ padding: '6px 16px', fontSize: 11 }}
                      onClick={() => setShowSkinMenu(true)}>
                      CHANGE
                    </button>
                  </div>
                </div>

                {/* Board info */}
                <div style={{ paddingTop: 9, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="profile-section-label">BOARD</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {board ? (
                      <div style={{ width: 80, height: 45, borderRadius: 4, overflow: 'hidden', border: '1px solid var(--bg4)', flexShrink: 0 }}>
                        <img src={'/data/shop/boards/' + encodeURIComponent(board) + '.png'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : null}
                    <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600, flex: 1 }}>
                      {board ? board : 'Default Board'}
                    </div>
                    <button className="btn" style={{ padding: '6px 16px', fontSize: 11 }}
                      onClick={() => setShowBoardGallery(true)}>
                      CHANGE
                    </button>
                  </div>
                </div>

              </div>

              {/* Right: Top Heroes */}
              {heroTip && window.CardSideTooltip && ReactDOM.createPortal(
                <div className="ppf-tip-host"><window.CardSideTooltip card={heroTip.card} imgUrl={heroTip.imageUrl} /></div>,
                document.body)}
              <div className="profile-heroes-col" style={{ borderLeft: '1px solid var(--bg4)', paddingLeft: 24, display: 'flex', flexDirection: 'column', flex: 1, minWidth: 140 }}>
                <div className="profile-section-label">TOP HEROES</div>
                {topHeroes.length === 0 ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ color: 'var(--text2)', fontSize: 11, textAlign: 'center', lineHeight: 1.6 }}>
                      No hero data yet.<br />Play games to track your best heroes!
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    {topHeroes.map((h, i) => {
                      const heroImg = (user.heroSkins && user.heroSkins[h.name]) ? cardImageUrl(h.name, user.heroSkins) : getCardImage(h.name);
                      const medal = ['🥇', '🥈', '🥉'][i];
                      return (
                        <div key={h.name} className="profile-top-hero"
                          onMouseEnter={() => { const c = CARDS_BY_NAME && CARDS_BY_NAME[h.name]; if (c) setHeroTip({ card: c, imageUrl: cardImageUrl(h.name, user.heroSkins) }); }}
                          onMouseLeave={() => setHeroTip(null)}>
                          <div className="profile-top-hero-rank">{medal}</div>
                          <div className="profile-top-hero-card">
                            {heroImg
                              ? <img src={heroImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              : <div style={{ width: '100%', height: '100%', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: 'var(--text2)' }}>?</div>
                            }
                            <div className="profile-top-hero-wr-overlay" style={{ color: h.winRate >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                              {h.winRate}%
                            </div>
                          </div>
                          <div className="profile-top-hero-details" style={{ flex: 1, minWidth: 0 }}>
                            <div className="profile-top-hero-name" title={h.name}>{h.name}</div>
                            <div className="profile-top-hero-stats" style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                              <span className="orbit-font" style={{ fontSize: 14, fontWeight: 700, color: h.winRate >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                                {h.winRate}%
                              </span>
                              <span className="profile-top-hero-wl" style={{ fontSize: 9, color: 'var(--text2)' }}>
                                {h.wins}W / {h.losses}L
                              </span>
                            </div>
                            <div className="profile-top-hero-bar">
                              <div className="profile-top-hero-bar-fill" style={{ width: h.winRate + '%', background: h.winRate >= 50 ? 'var(--success)' : 'var(--danger)' }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Battle Track Modal */}
          {showTrackGallery && trackData && (() => {
            const sel = user.battleTrack || null;
            const row = (id, label, sub, locked) => {
              const playing = previewTrack === id;
              return (
              <div key={id || 'default'} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
                border: '1px solid ' + (playing ? 'var(--accent)' : (sel === id ? 'var(--text2)' : 'var(--bg4)')), borderRadius: 4,
                background: playing ? 'rgba(102,182,255,.16)' : (sel === id ? 'rgba(255,255,255,.05)' : 'transparent'),
                boxShadow: playing ? '0 0 12px rgba(102,182,255,.45), inset 3px 0 0 var(--accent)' : 'none',
                opacity: locked ? 0.75 : 1, transition: 'background .15s, box-shadow .15s' }}>
                <button className="btn" style={{ padding: '4px 10px', fontSize: 11, minWidth: 34 }}
                  title={playing ? 'Stop preview' : 'Preview'}
                  disabled={id == null}
                  onClick={() => togglePreview(id)}>
                  {playing ? '■' : '▶'}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: playing ? 'var(--accent)' : 'var(--text)' }}>{locked ? '🔒 ' : ''}{label}</div>
                  {sub ? <div style={{ fontSize: 10, color: 'var(--text2)' }}>{sub}</div> : null}
                </div>
                {playing && (
                  <span className="pp-eq" title="Now playing" style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 2, height: 14 }}>
                    <i /><i /><i /><i />
                    <b style={{ fontSize: 10, color: 'var(--accent)', marginLeft: 6, alignSelf: 'center', letterSpacing: 1 }}>NOW PLAYING</b>
                  </span>
                )}
                {sel === id
                  ? <span style={{ fontSize: 10, color: 'var(--text2)', fontWeight: 700 }}>✓ SELECTED</span>
                  : <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} disabled={locked}
                      onClick={() => selectBattleTrack(id)}>SELECT</button>}
              </div>
              );
            };
            return (
              <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) closeTrackGallery(); }}>
                <div className="modal" style={{ maxWidth: 520, width: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                  <style>{`
                    @keyframes ppEq { 0%,100% { height: 3px; } 50% { height: 14px; } }
                    .pp-eq i { display: block; width: 3px; height: 3px; background: var(--accent); border-radius: 1px; animation: ppEq .8s ease-in-out infinite; }
                    .pp-eq i:nth-child(2) { animation-delay: .2s; } .pp-eq i:nth-child(3) { animation-delay: .4s; } .pp-eq i:nth-child(4) { animation-delay: .1s; }
                  `}</style>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                    <h3 className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', flex: 1 }}>BATTLE MUSIC</h3>
                    <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} onClick={closeTrackGallery}>✕ CLOSE</button>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 12 }}>
                    Your opponent hears the track you pick here. Beat a CPU {trackData.need} times to unlock its theme.
                  </div>
                  <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {row(null, 'Default', 'The standard battle theme', false)}
                    {trackData.generic.map(g => row(g.id, g.name, null, false))}
                    {trackData.themes.length > 0 && <div className="profile-section-label" style={{ marginTop: 10 }}>ARCHETYPE THEMES</div>}
                    {trackData.themes.map(t => row(t.id, t.name, t.archetype, false))}
                    <div className="profile-section-label" style={{ marginTop: 10 }}>OPPONENT THEMES</div>
                    {trackData.cpu.map(c => row(c.id, c.title || (heroDisplayName(c.name) + "'s Theme"),
                      (c.title ? heroDisplayName(c.name) + ' · ' : '') + (c.unlocked ? 'Unlocked' : (c.wins + ' / ' + trackData.need + ' wins')), !c.unlocked))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Sleeve Gallery Modal */}
          {showSkinMenu && (
            <ProfileSkinMenus ownedSkins={ownedSkinIds} selected={user.heroSkins || {}}
              onSelect={selectHeroSkin} onClose={() => setShowSkinMenu(false)} />
          )}

          {showSleeveGallery && (
            <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSleeveGallery(false); }}>
              <div className="modal" style={{ maxWidth: 620, width: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                  <h3 className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', flex: 1 }}>SELECT SLEEVE</h3>
                  <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} onClick={() => setShowSleeveGallery(false)}>✕ CLOSE</button>
                </div>
                <div style={{ overflowY: 'auto', flex: 1 }}>
                  <div className="profile-cb-gallery">
                    {/* Default sleeve */}
                    <div className={'profile-cb-gallery-item' + (!cardback ? ' active' : '')} role="button" tabIndex={0} onClick={() => quickSaveSleeve(null)}>
                      <div className="profile-cb-gallery-card">
                        <FramedImg src="/cardback.png" kind="sleeve" dupes={frameDupes.sleeve.default} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div className="profile-cb-gallery-label">Default</div>
                    </div>
                    {/* Owned shop sleeves */}
                    {ownedSleeves.map(sleeveId => (
                      <div key={sleeveId} className={'profile-cb-gallery-item' + (cardback === '/data/shop/sleeves/' + sleeveId + '.png' ? ' active' : '')} role="button" tabIndex={0}
                        onClick={() => quickSaveSleeve('/data/shop/sleeves/' + sleeveId + '.png')}>
                        <div className="profile-cb-gallery-card">
                          <FramedImg src={'/data/shop/sleeves/' + encodeURIComponent(sleeveId) + '.png'} kind="sleeve" dupes={frameDupes.sleeve[sleeveId]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div className="profile-cb-gallery-label">{sleeveNames[sleeveId] || sleeveId}</div>
                      </div>
                    ))}
                    {/* Previously uploaded cardbacks (legacy) */}
                    {uploadedCardbacks.map((cb, i) => (
                      <div key={'up' + i} className={'profile-cb-gallery-item' + (cardback === cb ? ' active' : '')} role="button" tabIndex={0} onClick={() => quickSaveSleeve(cb)}>
                        <div className="profile-cb-gallery-card">
                          <img src={cb} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div className="profile-cb-gallery-label">Custom {i + 1}</div>
                      </div>
                    ))}
                  </div>
                  {ownedSleeves.length === 0 && uploadedCardbacks.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 11, marginTop: 12 }}>
                      Visit the Shop to unlock more sleeves!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Avatar Gallery Modal */}
          {showAvatarGallery && (
            <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowAvatarGallery(false); }}>
              <div className="modal" style={{ maxWidth: 620, width: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                  <h3 className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', flex: 1 }}>SELECT AVATAR</h3>
                  <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} onClick={() => setShowAvatarGallery(false)}>✕ CLOSE</button>
                </div>
                <div style={{ overflow: 'hidden auto', flex: 1 }} onScroll={() => setAvatarTip(null)}>
                  <div className="profile-avatar-gallery">
                    {/* Standard avatars (free) */}
                    {standardAvatars.map(file => {
                      const url = '/avatars/' + encodeURIComponent(file);
                      return (
                        <div key={file} className={'profile-avatar-gallery-item' + (avatar === url ? ' active' : '')} role="button" tabIndex={0}
                          onClick={() => quickSaveAvatar(url)} {...avatarTipProps(ppCamelSpaces(file.replace(/\.[^.]+$/, '')))}>
                          <div className="profile-avatar-gallery-img">
                            <FramedImg src={url} kind="avatar" dupes={frameDupes.avatar['std:' + file.replace(/\.[^.]+$/, '')]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        </div>
                      );
                    })}
                    {/* Owned shop avatars */}
                    {ownedAvatars.map(avatarId => {
                      const url = '/data/shop/avatars/' + encodeURIComponent(avatarId) + '.png';
                      return (
                        <div key={avatarId} className={'profile-avatar-gallery-item' + (avatar === url ? ' active' : '')} role="button" tabIndex={0}
                          onClick={() => quickSaveAvatar(url)} {...avatarTipProps(avatarNames[avatarId] || ppCamelSpaces(avatarId))}>
                          <div className="profile-avatar-gallery-img">
                            <FramedImg src={url} kind="avatar" dupes={frameDupes.avatar[avatarId]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {avatarTip && <PpFloatTip text={avatarTip.text} cx={avatarTip.cx} top={avatarTip.top} above={avatarTip.above} />}
                  {standardAvatars.length === 0 && ownedAvatars.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 11, marginTop: 12 }}>
                      Visit the Shop to unlock more avatars!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Board Gallery Modal */}
          {showBoardGallery && (
            <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowBoardGallery(false); }}>
              <div className="modal" style={{ maxWidth: 620, width: '90vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                  <h3 className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', flex: 1 }}>SELECT BOARD</h3>
                  <button className="btn" style={{ padding: '4px 12px', fontSize: 10 }} onClick={() => setShowBoardGallery(false)}>✕ CLOSE</button>
                </div>
                <div style={{ overflowY: 'auto', flex: 1 }}>
                  <div className="profile-cb-gallery">
                    {/* Default board */}
                    <div className={'profile-cb-gallery-item' + (!board ? ' active' : '')} role="button" tabIndex={0} onClick={() => quickSaveBoard(null)}>
                      <div className="profile-cb-gallery-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg3)' }}>
                        <span style={{ fontSize: 11, color: 'var(--text2)' }}>Default</span>
                      </div>
                      <div className="profile-cb-gallery-label">Default</div>
                    </div>
                    {/* Owned shop boards */}
                    {ownedBoards.map(boardId => (
                      <div key={boardId} className={'profile-cb-gallery-item' + (board === boardId ? ' active' : '')} role="button" tabIndex={0}
                        onClick={() => quickSaveBoard(boardId)}>
                        <div className="profile-cb-gallery-card">
                          <img src={'/data/shop/boards/' + encodeURIComponent(boardId) + '.png'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div className="profile-cb-gallery-label">{boardId}</div>
                      </div>
                    ))}
                  </div>
                  {ownedBoards.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 11, marginTop: 12 }}>
                      Visit the Shop to unlock boards!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS, CHANGE PASSWORD und EMAIL & RECOVERY teilen sich eine Zeile
              (drei Spalten) — sonst passt das Profil nicht auf einen Bildschirm. */}
          <div className="profile-zweispaltig">
          {/* Settings */}
          <div className="profile-section profile-section-wide pp-fenster">
            <div className="profile-section-label">SETTINGS</div>
            <div className="profile-schalter-spalte">
              <ProfilSchalter an={playAnimations} onToggle={togglePlayAnimations}
                label="Play Animations"
                tipp="Disable to skip battle animations — faster gameplay on low-power devices."
                zeigeTipp={zeigeTipp} versteckeTipp={versteckeTipp} />
              <ProfilSchalter an={screenShake}
                onToggle={() => { const neu = !screenShake; setScreenShake(neu); if (window.ppFx67SetzeWackelnOption) window.ppFx67SetzeWackelnOption(neu); }}
                label="Screen Shake"
                tipp="The board shakes and flashes briefly on heavy hits and landings. Disable if it bothers you (this device only)."
                zeigeTipp={zeigeTipp} versteckeTipp={versteckeTipp} />
              {/* v1463: Helden-Anzeige */}
              <ProfilSchalter an={displayHeroes}
                onToggle={() => saveHeroDisplay(!displayHeroes, !displayHeroes, !displayHeroes)}
                label="Display Heroes"
                tipp="Shows animated Heroes standing on their cards on the board."
                zeigeTipp={zeigeTipp} versteckeTipp={versteckeTipp} />
              <ProfilSchalter an={dynamicHeroes} gesperrt={!displayHeroes}
                onToggle={() => saveHeroDisplay(displayHeroes, !dynamicHeroes)}
                label="Dynamic Heroes"
                tipp={displayHeroes
                  ? 'Heroes fold back into their cards while you choose a target, so nothing blocks your view.'
                  : 'Heroes fold back into their cards while you choose a target. Needs "Display Heroes".'}
                zeigeTipp={zeigeTipp} versteckeTipp={versteckeTipp} />
              <ProfilSchalter an={displayCreatures} gesperrt={!displayHeroes}
                onToggle={() => saveHeroDisplay(displayHeroes, dynamicHeroes, !displayCreatures)}
                label="Display Creatures"
                tipp={displayHeroes
                  ? 'Shows animated Creatures standing on their cards on the board. Turn off for a calmer board or on low-power devices. Never shown on phones.'
                  : 'Shows animated Creatures standing on their cards on the board. Needs "Display Heroes".'}
                zeigeTipp={zeigeTipp} versteckeTipp={versteckeTipp} />
            </div>
            {GameTooltipProfil && <GameTooltipProfil />}
          </div>

          {/* Change Password */}
          <div className="profile-section profile-section-wide pp-fenster">
            <div className="profile-section-label">CHANGE PASSWORD</div>
            <div className="profile-passwort-spalte">
              <input className="input" type="password" placeholder="Current password" value={oldPw}
                onChange={e => setOldPw(e.target.value)} />
              <input className="input" type="password" placeholder="New password" value={newPw}
                onChange={e => setNewPw(e.target.value)} />
              <input className="input" type="password" placeholder="Repeat new password" value={confirmPw}
                onChange={e => setConfirmPw(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && changePassword()} />
              <button className="btn" style={{ padding: '8px 18px', fontSize: 11, whiteSpace: 'nowrap', alignSelf: 'flex-end' }}
                onClick={changePassword} disabled={pwSaving}>
                {pwSaving ? '...' : 'CHANGE'}
              </button>
            </div>
          </div>

          {/* Email & recovery */}
          <div className="profile-section profile-section-wide pp-fenster">
            <div className="profile-section-label">EMAIL &amp; RECOVERY</div>
            {user.email && !emailEditing ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--text)' }}>{user.email}</span>
                <span style={{ fontSize: 10, color: 'var(--success)', border: '1px solid var(--success)', borderRadius: 4, padding: '1px 6px' }}>VERIFIED</span>
                <button className="btn" style={{ padding: '6px 14px', fontSize: 10, marginLeft: 'auto' }}
                  onClick={() => { setEmailEditing(true); setEmailStage('idle'); setEmailInput(''); setEmailCode(''); }}>
                  CHANGE
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {!user.email && (
                  <span style={{ fontSize: 11, color: 'var(--text2)' }}>
                    Add a verified email so you can recover your account if you forget your password.
                  </span>
                )}
                {emailStage === 'idle' ? (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input className="input" type="email" placeholder="your@email.com" value={emailInput}
                      onChange={e => setEmailInput(e.target.value)} style={{ flex: 1 }}
                      onKeyDown={e => e.key === 'Enter' && requestEmailCode()} />
                    {user.email && emailEditing && (
                      <input className="input" type="password" placeholder="current password" value={emailPw}
                        onChange={e => setEmailPw(e.target.value)} style={{ flex: 1 }} autoComplete="current-password"
                        onKeyDown={e => e.key === 'Enter' && requestEmailCode()} />
                    )}
                    <button className="btn" style={{ padding: '8px 18px', fontSize: 11, whiteSpace: 'nowrap' }}
                      onClick={requestEmailCode} disabled={emailBusy}>{emailBusy ? '...' : 'SEND CODE'}</button>
                    {user.email && emailEditing && (
                      <button className="btn" style={{ padding: '8px 14px', fontSize: 11 }}
                        onClick={() => { setEmailEditing(false); setEmailStage('idle'); }}>CANCEL</button>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text2)', whiteSpace: 'nowrap' }}>Code sent to <b style={{ color: 'var(--text)' }}>{emailInput}</b></span>
                    <input className="input auth-code" inputMode="numeric" placeholder="000000" maxLength={6} value={emailCode}
                      onChange={e => setEmailCode(e.target.value.replace(/\D/g, ''))} style={{ flex: 1, fontSize: 16, letterSpacing: 6 }}
                      onKeyDown={e => e.key === 'Enter' && confirmEmailCode()} />
                    <button className="btn btn-success" style={{ padding: '8px 18px', fontSize: 11, whiteSpace: 'nowrap' }}
                      onClick={confirmEmailCode} disabled={emailBusy}>{emailBusy ? '...' : 'CONFIRM'}</button>
                    <button className="btn" style={{ padding: '8px 14px', fontSize: 11 }}
                      onClick={() => setEmailStage('idle')}>BACK</button>
                  </div>
                )}
              </div>
            )}
            <DiscordLinkRow isGuest={!!user.isGuest} />
          </div>
          </div>

        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
//  SHOP SCREEN
// ═══════════════════════════════════════════

// Purchase celebration overlay — centered on the bought item
function PurchaseCelebration({ cx, cy, onDone }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ox = cx ?? window.innerWidth / 2;
    const oy = cy ?? window.innerHeight / 2;
    // ★ W86u2 (Pixelart): gezeichnet von `ppPixelPartikel` (app-shared.jsx) — ganze Kunstpixel, 30 Hz, Dither statt Alpha, keine Drehung/Weichzeichner.
    const stopp = window.ppPixelPartikel(canvas, shopBurstParticles(ox, oy, 260, 1.2), { px: 2, onFertig: onDone, maxMs: 2500 });
    const timer = setTimeout(onDone, 2500);
    return () => { stopp(); clearTimeout(timer); };
  }, []);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, pointerEvents: 'none' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      <div className="shop-purchase-text" style={{ top: Math.max(40, (cy ?? window.innerHeight / 2) - 60), left: cx ?? '50%' }}>PURCHASED!</div>
    </div>
  );
}

// „Mögliche Pulls“: ein Streifen mit Beispielen aus dem Pool (nur, was der Spieler noch NICHT besitzt —
// genau das kann der nächste Pull ergeben). Wechselt alle paar Sekunden hart (kein Überblenden: Pixelart).
// Gemeinsame Partikel-Salve für Shop-Effekte (Kauf-Fanfare und Pull-Reveal): bunte Pixelsprites in Palettenfarben
// plus ein Funkenring. Gezeichnet von `ppPixelPartikel` (app-shared.jsx): ganze Kunstpixel, Dither statt Alpha.
function shopBurstParticles(ox, oy, n, speedMul) {
  const colors = ['#fad54a', '#f9ac20', '#f7f7ad', '#fb1ea9', '#1aedff', '#b1ff1a', '#f87420', '#ffffff'];
  const shapes = ['star', 'circle', 'diamond', 'spark'];
  const sm = speedMul || 1;
  const particles = [];
  for (let i = 0; i < n; i++) {
    const angle = (Math.PI * 2 * i / n) + (Math.random() - 0.5) * 0.5;
    const speed = (3 + Math.random() * 9) * sm;
    particles.push({
      x: ox, y: oy,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
      size: 3 + Math.random() * 9, color: colors[Math.floor(Math.random() * colors.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      life: 1, decay: 0.007 + Math.random() * 0.011,
      rotation: 0, rotSpeed: 0,
      gravity: 0.06 + Math.random() * 0.04,
    });
  }
  const ring = Math.round(n / 3);
  for (let i = 0; i < ring; i++) {
    const angle = (Math.PI * 2 * i / ring);
    const dist = 50 + Math.random() * 30;
    particles.push({
      x: ox + Math.cos(angle) * dist, y: oy + Math.sin(angle) * dist,
      vx: Math.cos(angle) * 1.5 * sm, vy: Math.sin(angle) * 1.5 * sm,
      size: 2 + Math.random() * 4, color: '#fad54a',
      shape: 'spark', life: 1, decay: 0.015 + Math.random() * 0.01,
      rotation: 0, rotSpeed: 0, gravity: 0,
    });
  }
  return particles;
}

// Weitere Partikelformen für die Pull-Inszenierung (Palettenfarben, ganze Kunstpixel — Zeichnen übernimmt ppPixelPartikel).
// Münzregen: Gold fällt von oben über die ganze Breite.
function shopCoinParticles(n) {
  const cols = ['#fad54a', '#f9ac20', '#f7f7ad', '#fad54a'], out = [];
  for (let i = 0; i < n; i++) {
    out.push({ x: Math.random() * window.innerWidth, y: -20 - Math.random() * 260, vx: (Math.random() - 0.5) * 1.5, vy: 2 + Math.random() * 3,
      size: 8 + Math.random() * 6, color: cols[i % cols.length], shape: Math.random() < 0.6 ? 'circle' : 'diamond',
      life: 1, decay: 0.006 + Math.random() * 0.004, rotation: 0, rotSpeed: 0, gravity: 0.09 });
  }
  return out;
}
// Sternenring: große Kreuz-Sterne fliegen nach außen.
function shopStarParticles(ox, oy, n) {
  const cols = ['#ffffff', '#f7f7ad', '#fad54a', '#1aedff'], out = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i / n), v = 5 + (i % 3) * 2;
    out.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: 14 + (i % 2) * 6, color: cols[i % cols.length], shape: 'star',
      life: 1, decay: 0.014, rotation: 0, rotSpeed: 0, gravity: 0 });
  }
  return out;
}

const SHOP_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Raster der Risse über dem Kartenrücken (Karte 5:7) bzw. dem Avatar-Siegel (quadratisch).
const SHOP_CRACK_GRID = { card: { w: 50, h: 70 }, avatar: { w: 56, h: 56 } };

// Die Risse EINES Klicks: zwei Hauptbrüche in entgegengesetzte Richtungen, die gezielt bis an den Rand laufen (so überziehen
// die fünf Klicks zusammen die ganze Fläche), mit Seitenästen zwischen den Strahlen und einem gezackten Ring (Spinnennetz).
// Liefert die Rasterpunkte nach Abstand vom Zentrum sortiert (der Bruch wächst von innen nach außen) und die Hauptrichtungen.
function shopMakeCracks(W, H, base, webR) {
  const cx = W / 2, cy = H / 2, seen = new Set(), pts = [];
  const put = (x, y) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const k = y * W + x;
    if (!seen.has(k)) { seen.add(k); pts.push({ x, y, r: Math.hypot(x - cx, y - cy) }); }
    return true;
  };
  const seg = (x0, y0, x1, y1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) if (!put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
    return true;
  };
  // Schnittpunkt eines Strahls von (x, y) in Richtung a mit dem Rand, mal Anteil `share` (1 = bis zum Rand)
  const toEdge = (x, y, a, share) => {
    const dx = Math.cos(a), dy = Math.sin(a);
    const tx = dx > 1e-6 ? (W - 1 - x) / dx : dx < -1e-6 ? (0 - x) / dx : Infinity;
    const ty = dy > 1e-6 ? (H - 1 - y) / dy : dy < -1e-6 ? (0 - y) / dy : Infinity;
    const t = Math.max(0, Math.min(tx, ty)) * share;
    return [x + dx * t, y + dy * t];
  };
  const crack = (x, y, tgt, depth) => {
    for (let guard = 0; guard < 60; guard++) {
      const dist = Math.hypot(tgt[0] - x, tgt[1] - y);
      if (dist < 2) return;
      const toT = Math.atan2(tgt[1] - y, tgt[0] - x), ang = toT + (Math.random() - 0.5) * 1.0;   // scharfe Knicke um die Zielrichtung
      const len = Math.min(dist, 3 + Math.random() * 3.5);
      const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
      if (!seg(x, y, nx, ny)) return;
      x = nx; y = ny;
      if (depth < 2 && dist > 10 && Math.random() < 0.12) {
        const ba = toT + (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.5);
        crack(x, y, toEdge(x, y, ba, 0.55 + Math.random() * 0.4), depth + 1);
      }
    }
  };
  const a1 = base, a2 = base + Math.PI + (Math.random() - 0.5) * 0.5;
  crack(cx, cy, toEdge(cx, cy, a1, 1), 0);
  crack(cx, cy, toEdge(cx, cy, a2, 1), 0);
  if (webR > 0) {                                                       // gezackter Ring um die Mitte
    let t = Math.random() * 6.28, px = null, py = null;
    const sweep = 0.9 + Math.random() * 0.7, ry = webR * H / W;
    for (const end = t + sweep; t < end; t += 0.18 + Math.random() * 0.12) {
      const j = (Math.random() - 0.5) * 1.6, x = cx + Math.cos(t) * (webR + j), y = cy + Math.sin(t) * (ry + j);
      if (px !== null) seg(px, py, x, y);
      px = x; py = y;
    }
  }
  pts.sort((p, q) => p.r - q.r);
  return { pts, dirs: [a1, a2] };
}

// Das versiegelte Avatar-Tile (60×60 Pixel): dunkle Dither-Fläche, Rahmen aus Gold, Dunkel und Cyan, Eckstifte, Fragezeichen.
// Als Bild erzeugt, damit es sich wie der Kartenrücken in Splitter zerlegen lässt.
function shopSealedArt() {
  const c = document.createElement('canvas'); c.width = c.height = 60;
  const g = c.getContext('2d');
  const col = (h) => (window.ppSnap ? window.ppSnap(h) : h);
  g.fillStyle = col('#12101f'); g.fillRect(0, 0, 60, 60);
  g.fillStyle = col('#2b0b47');
  for (let y = 4; y < 56; y++) for (let x = 4; x < 56; x++) if (((x + y) & 1) === 0 && ((x >> 2) + (y >> 2)) % 3 === 0) g.fillRect(x, y, 1, 1);
  const ring = (i, hex) => { g.fillStyle = col(hex); g.fillRect(i, i, 60 - 2 * i, 1); g.fillRect(i, 59 - i, 60 - 2 * i, 1); g.fillRect(i, i, 1, 60 - 2 * i); g.fillRect(59 - i, i, 1, 60 - 2 * i); };
  ring(0, '#fad54a'); ring(1, '#fad54a'); ring(2, '#08060c'); ring(3, '#1aedff');
  g.fillStyle = col('#fad54a');
  for (const [x, y] of [[5, 5], [52, 5], [5, 52], [52, 52]]) g.fillRect(x, y, 3, 3);
  const Q = [[1, 0, 3, 1], [0, 1, 1, 1], [4, 1, 1, 1], [4, 2, 1, 1], [3, 3, 1, 1], [2, 4, 1, 1], [2, 6, 1, 1]];   // 5×7-Fragezeichen
  for (const [dx, dy] of [[2, 2], [0, 0]]) {
    g.fillStyle = dx ? col('#08060c') : col('#fad54a');
    for (const [x, y, w, h] of Q) g.fillRect(20 + x * 4 + dx, 16 + y * 4 + dy, w * 4, h * 4);
  }
  return c.toDataURL('image/png');
}

// Mosaik-Auflösung: das Avatar-Bild setzt sich aus groben Blöcken zu voller Schärfe zusammen (Pixelart-typisch, in harten Stufen).
// Rang-Aufstieg: das alte Bild (alter Rahmen) wird Zelle für Zelle durch das neue ersetzt — Dither + Diagonale wie ein Scanner, die Kante
// blitzt golden/weiß. Reine Pixelzellen auf der virtuellen Uhr der Inszenierung (`vt`), kein Alpha, kein Weichzeichnen.
function ShopRankSwap({ oldSrc, newSrc, t0Ref, vt, dur, sq }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv || !oldSrc || !newSrc) return undefined;
    let dead = false, timer = 0;
    const A = new Image(), B = new Image();
    let loaded = 0;
    const go = () => {
      if (dead || ++loaded < 2) return;
      const w = A.naturalWidth || 200, h = A.naturalHeight || 200;
      cv.width = w; cv.height = h;
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(A, 0, 0, w, h);
      const cs = Math.max(2, Math.round(w / 40)), nx = Math.ceil(w / cs), ny = Math.ceil(h / cs);
      const thr = new Float32Array(nx * ny), st = new Uint8Array(nx * ny);
      const bayer = (x, y) => SHOP_BAYER[(y & 3) * 4 + (x & 3)] / 16;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) thr[y * nx + x] = 0.72 * ((x / nx + y / ny) / 2) + 0.28 * bayer(x, y) * 0.94;
      const edge = ['#ffffff', '#fad54a', '#f7f7ad'].map(c => (window.ppSnap ? window.ppSnap(c) : c));
      const tick = () => {
        if (dead) return;
        const t0 = t0Ref.current;
        const p = t0 == null ? 0 : Math.max(0, Math.min(1, (vt.current - t0) / dur));
        if (p > 0) {
          for (let i = 0; i < thr.length; i++) {
            if (st[i] === 2) continue;
            const x = (i % nx) * cs, y = ((i / nx) | 0) * cs;
            if (p >= 1 || thr[i] <= p) { g.drawImage(B, x * B.naturalWidth / w, y * B.naturalHeight / h, cs * B.naturalWidth / w, cs * B.naturalHeight / h, x, y, cs, cs); st[i] = 2; }
            else if (thr[i] <= p + 0.07 && st[i] === 0) { g.fillStyle = edge[(i + ((i / nx) | 0)) % edge.length]; g.fillRect(x, y, cs, cs); st[i] = 1; }
          }
        }
        if (p < 1) timer = setTimeout(tick, 33);
      };
      tick();
    };
    A.onload = go; B.onload = go; A.src = oldSrc; B.src = newSrc;
    return () => { dead = true; clearTimeout(timer); };
  }, [oldSrc, newSrc]);
  return <canvas ref={ref} className={'pull-fx-swap' + (sq ? ' pull-fx-swap-sq' : '')} />;
}

function ShopMosaic({ src, fast }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return undefined;
    let dead = false, timer = 0;
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const N = img.naturalWidth || 200;
      cv.width = N; cv.height = N;
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
      const steps = [3, 5, 8, 12, 18, 28, 44, 0];
      let i = 0;
      const tick = () => {
        if (dead) return;
        const b = steps[i++];
        g.clearRect(0, 0, N, N);
        if (b) { tmp.width = tmp.height = b; tg.imageSmoothingEnabled = true; tg.drawImage(img, 0, 0, b, b); g.drawImage(tmp, 0, 0, N, N); }
        else g.drawImage(img, 0, 0, N, N);
        if (i < steps.length) timer = setTimeout(tick, fast ? 24 : 110);
      };
      tick();
    };
    img.src = src;
    return () => { dead = true; clearTimeout(timer); };
  }, [src]);
  return <canvas ref={ref} className="pull-fx-mosaic" />;
}

// Die Pull-Inszenierung — Pixelart, ohne Vollbild-Blitze. Zwei Fassungen (`reveal.kind`):
//   'card'   (Skins, Sleeves, Structure Decks — 5:7): Beschwörungskreis auf dem Boden, Lichtsäule, kreisende Funken; der
//            Kartenrücken steigt aus dem Kreis, überzieht sich mit Rissen und zerspringt in 6×8 Splitter.
//   'avatar' (quadratisch): ein versiegeltes Tile in einem Tunnel aus Quadraten, die nach außen strömen; Funken umrunden das Tile
//            auf einer Quadratbahn; es zerspringt in 8×8 Splitter, der Avatar löst sich per Mosaik zu voller Schärfe auf.
// Gemeinsam: Dither-Einblendung, fünf Risse (sie überziehen die ganze Fläche), „Überladung“, Explosion (Druckwellenring, Strahlen,
// Beben, Salven), Enthüllung mit Banner, Sternenring und Münzregen. Klang und Bild sind gekoppelt: Töne laufen NUR über `cue()`.
// Klick überspringt. Der Reveal öffnet sofort beim Drücken von PULL (`reveal.pending`) und wartet am Höhepunkt auf den Server.
function ShopPullReveal({ reveal, onClose, fast, onToggleFast }) {
  const AV = (reveal && reveal.kind) === 'avatar';
  // Bei einem Duplikat trägt das Bild schon den neuen Rahmen (Avatar/Sleeve: useFramedSrc; Skin-Karten: `?rahmen=N` in der URL)
  const frontSrc = useFramedSrc(reveal && !reveal.pending ? reveal.imgUrl : null, (reveal && reveal.frameKind) || 'card', reveal && reveal.frameKind ? reveal.dupes : 0);
  // Rang-Aufstieg (Kopie): erst das Bild mit dem ALTEN Rahmen, dann wird der Rahmen mit Funken und Partikeln aufgewertet (ShopRankSwap)
  const rankUp = !!(reveal && reveal.isNew === false);
  const oldDupes = rankUp ? Math.max(0, (reveal.dupes || 1) - 1) : 0;
  const oldFramed = useFramedSrc(rankUp && !reveal.pending && reveal.frameKind ? reveal.imgUrl : null, (reveal && reveal.frameKind) || 'card', reveal && reveal.frameKind ? oldDupes : 0);
  const oldSrc = (!rankUp || reveal.pending) ? null
    : (reveal.frameKind ? oldFramed : String(reveal.imgUrl || '').replace(/\?rahmen=\d+/, oldDupes > 0 ? '?rahmen=' + oldDupes : ''));
  const swapT0 = useRef(null);                     // virtuelle Zeit, zu der der Rahmentausch beginnt (null: noch nicht)
  const SWAP_DUR = 900;
  const [upDone, setUpDone] = useState(false);
  const reduced = useMemo(() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } }, []);
  const [phase, setPhase] = useState('charge');   // 'charge' | 'shatter' | 'reveal'
  const [overload, setOverload] = useState(false); // letzte Stufe vor dem Einschlag: das Siegel zittert dauernd
  const [tremor, setTremor] = useState(0);        // Zähler: Zucken (gerade/ungerade = zwei gleiche Animationen im Wechsel)
  const [quake, setQuake] = useState(0);          // Zähler: Bildschirm bebt
  const [sheen, setSheen] = useState(0);          // Zähler: Lichtstreifen über dem Banner
  const [canClose, setCanClose] = useState(false);
  const alive = useRef(true);
  const climaxed = useRef(false);
  const abortRef = useRef(false);                  // Escape: Animation abbrechen, direkt zum Ergebnis
  const rootRef = useRef(null);
  // Zeit der Inszenierung: eine virtuelle Uhr (ms seit dem Öffnen), die mit Faktor 1 oder 5 läuft. Zeitplan, Szene, Partikel und
  // CSS-Animationen hängen alle an ihr, so lässt sich der Tempo-Schalter (Checkbox im Shop / Leertaste) auch mitten im Lauf umlegen.
  const vt = useRef(0);
  const ev = useRef([]);                           // Zeitplan: { at, fn } in virtueller Zeit
  const speedRef = useRef(fast ? 5 : 1);
  speedRef.current = fast ? 5 : 1;
  const toggleRef = useRef(onToggleFast); toggleRef.current = onToggleFast;
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const revealed = useRef(false);
  const revealRef = useRef(reveal);
  revealRef.current = reveal;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const sceneRef = useRef(null);
  const slotRef = useRef(null);
  const crackRef = useRef(null);
  const partRef = useRef(null);
  const parts = useRef([]);
  const grid = SHOP_CRACK_GRID[AV ? 'avatar' : 'card'];
  const S = useRef({ t0: 0, stage: 0, lit: 0, litTarget: 0, pw: 0, ripple: 0, blast: 0, tun: 0, bigQuake: false, tReveal: 0, overload: 0, crack: [-1, -1, -1, -1, -1] });
  const NC = AV ? 8 : 6, NR = 8;
  const shards = useMemo(() => Array.from({ length: NC * NR }, (_, i) => {
    const col = i % NC, row = (i / NC) | 0;
    return { col, row, dx: Math.round((col - (NC - 1) / 2) * (AV ? 78 : 86) + (Math.random() - 0.5) * 60), dy: Math.round((row - 3.5) * 44 - 90 + (Math.random() - 0.5) * 70), d: Math.round(Math.random() * 90) };
  }), []);
  const sealedUrl = useMemo(() => (AV ? shopSealedArt() : null), []);
  const backUrl = AV ? sealedUrl : '/cardback.png';
  const rankUpRef = useRef(rankUp); rankUpRef.current = rankUp;
  const later = (fn, ms) => { ev.current.push({ at: vt.current + ms, fn }); };
  const clearLater = () => { ev.current = []; };

  // Eine gemeinsame Partikelfläche für alle Salven.
  const emit = (list) => {
    const a = parts.current;
    let w = 0;
    for (let i = 0; i < a.length; i++) if (a[i].life > 0) a[w++] = a[i];
    a.length = w;
    for (const p of list) a.push(p);
  };

  // Funken entlang des Kartenrands (Rahmen-Upgrade): sprühen nach außen, ganze Pixel in Palettenfarben
  const rimSparks = (n, sp) => {
    const el = slotRef.current; if (!el) return;
    const r = el.getBoundingClientRect(), cols = ['#ffffff', '#f7f7ad', '#fad54a', '#1aedff', '#f9ac20'], out = [];
    for (let i = 0; i < n; i++) {
      const t = Math.random() * 4, side = Math.floor(t) % 4, f = t - Math.floor(t);
      const x = side === 0 ? r.left + r.width * f : side === 2 ? r.right - r.width * f : side === 1 ? r.right : r.left;
      const y = side === 1 ? r.top + r.height * f : side === 3 ? r.bottom - r.height * f : side === 0 ? r.top : r.bottom;
      const nxv = side === 1 ? 1 : side === 3 ? -1 : 0, nyv = side === 0 ? -1 : side === 2 ? 1 : 0, k = (1 + Math.random() * 3) * sp;
      out.push({ x, y, vx: nxv * k + (Math.random() - 0.5) * 1.5, vy: nyv * k + (Math.random() - 0.5) * 1.5 - 0.4, size: 4 + Math.random() * 8,
        color: cols[i % cols.length], shape: Math.random() < 0.5 ? 'star' : 'spark', life: 1, decay: 0.016 + Math.random() * 0.02, rotation: 0, rotSpeed: 0, gravity: 0.03 });
    }
    emit(out);
  };

  // cue = Klang + Bild. c: { sound | sounds: [[name, opts], …], stage, lit, crack, overload, ripple, blast, tremor, quake (true | 2 = stark),
  //                          sheen, burst: [fx, fy, n, speed], stars, coins }
  const cue = (c) => {
    try {
      if (window.playSFX) {
        // ×5: die langen Aufbau-Klänge entfallen, schnell aufeinanderfolgende gleiche Klänge werden zusammengefasst
        const quick = speedRef.current > 1, skipQuick = { pull_circle: 1, pull_swell: 1, pull_sparkle: 1 };
        const play = (name, opt) => { if (quick && skipQuick[name]) return; window.playSFX(name, { dedupe: quick ? 150 : 0, ...(opt || {}) }); };
        if (c.sound) play(c.sound, c.opt);
        for (const sd of (c.sounds || [])) play(sd[0], sd[1]);
      }
    } catch {}
    const st = S.current, now = vt.current;
    if (c.overload) { st.overload = now; setOverload(true); }
    if (c.stage != null) st.stage = c.stage;
    if (c.lit != null) st.litTarget = c.lit;
    if (c.crack != null) st.crack[c.crack] = now;
    if (c.ripple) st.ripple = now;
    if (c.blast) st.blast = now;
    if (c.tremor) setTremor(n => n + 1);
    if (c.quake) { st.bigQuake = c.quake === 2; setQuake(n => n + 1); }
    if (c.sheen) setSheen(n => n + 1);
    if (c.burst) emit(shopBurstParticles(window.innerWidth * c.burst[0], window.innerHeight * c.burst[1], c.burst[2], c.burst[3]));
    if (c.stars) emit(shopStarParticles(window.innerWidth / 2, window.innerHeight * 0.5, c.stars));
    if (c.coins) emit(shopCoinParticles(c.coins));
  };

  const toReveal = () => {
    if (revealed.current) return;
    revealed.current = true;
    clearLater();
    S.current.tReveal = vt.current;
    setPhase('reveal');
    cue({ sound: 'pull_reveal', stage: 7, quake: true, burst: [0.5, 0.5, 200, 1.1] });                  // Siegel steigt/löst sich auf, Banner fällt, Strahlen blenden ein
    later(() => cue({ sound: 'pull_sparkle', stars: 28, sheen: true }), 200);                          // Sternenring + Lichtstreifen über dem Banner
    later(() => cue({ sound: 'gold_gain', coins: 90, burst: [0.3, 0.5, 100, 0.9] }), 520);              // Münzregen
    later(() => emit(shopBurstParticles(window.innerWidth * 0.7, window.innerHeight * 0.5, 100, 0.9)), 530);
    if (!rankUpRef.current) { later(() => setCanClose(true), 1000); return; }
    if (abortRef.current) { swapT0.current = -1e9; setUpDone(true); later(() => setCanClose(true), 1000); return; }   // Escape: gleich das neue Bild
    // Rahmen-Upgrade: das alte Bild steht kurz da, dann tauscht ein Scan den Rahmen aus (Klang steigt, Funken laufen am Rand entlang)
    const T = 1500;
    later(() => { swapT0.current = vt.current; cue({ sounds: [['pull_swell', { rate: 1.1 }], ['pull_crack', { rate: 1.25 }]], quake: true, burst: [0.5, 0.5, 70, 0.8] }); rimSparks(46, 0.7); }, T);
    [[0, 250], [7, 500], [12, 750]].forEach(([semis, dt], k) => later(() => { cue({ sound: 'pull_note', opt: { rate: Math.pow(2, semis / 12), volume: 0.75 }, burst: [0.5, 0.5, 26 + k * 10, 0.7 + k * 0.15] }); rimSparks(22, 0.8 + k * 0.2); }, T + dt));
    later(() => { cue({ sounds: [['ascension'], ['pull_sparkle']], quake: 2, stars: 32, sheen: true, burst: [0.5, 0.5, 240, 1.5] }); rimSparks(90, 1.3); setUpDone(true); }, T + SWAP_DUR);
    later(() => emit(shopBurstParticles(window.innerWidth * 0.5, window.innerHeight * 0.5, 120, 1.1)), T + SWAP_DUR + 250);
    later(() => setCanClose(true), T + SWAP_DUR + 600);
  };

  // Höhepunkt: wartet, bis die Antwort des Servers da ist; dann bricht es frei — eine Explosion.
  const climax = () => {
    if (climaxed.current || !alive.current) return;
    if (revealRef.current && revealRef.current.pending) { later(climax, 80); return; }
    climaxed.current = true;
    clearLater();
    try { const im = new Image(); im.src = revealRef.current.imgUrl; } catch {}
    if (abortRef.current) { toReveal(); return; }       // Escape: ohne Explosion direkt zum Ergebnis
    setPhase('shatter');
    // Splitter + Druckwellenring + Strahlen + starkes Beben + Salve; der Klang ist die Explosion (mit tiefem Einschlag darunter)
    cue({ sounds: [['pull_shatter'], ['heavy_impact', { rate: 0.72, volume: 0.7 }]], stage: 6, ripple: !AV, blast: true, quake: 2, burst: [0.5, 0.5, 340, 1.7] });
    later(() => emit(shopBurstParticles(window.innerWidth * 0.5, window.innerHeight * 0.5, 200, 2.1)), 130);
    later(() => emit(shopBurstParticles(window.innerWidth * 0.5, window.innerHeight * 0.5, 160, 1.2)), 300);
    later(toReveal, 780);
  };

  useEffect(() => {
    if (reduced) { later(climax, 0); return () => { alive.current = false; clearLater(); }; }
    // Klangkulisse = Animation: Kreis/Tunnel baut sich auf (Swell), fünf Risse (Knacken + je ein Glockenton, Dur-Arpeggio steigt),
    // Überladung (steigender Sweep), Explosion, Enthüllung (Akkord), Sternenring (Glockenarpeggio), Münzen.
    later(() => cue({ sound: 'pull_circle', opt: AV ? { rate: 1.25 } : {} }), 60);
    const BEAT = (i, semis, burst) => () => cue({
      sounds: [['pull_crack', { rate: 0.94 + 0.07 * i, volume: 0.75 + 0.06 * i }], ['pull_note', { rate: Math.pow(2, semis / 12), volume: 0.55 + 0.05 * i }]],
      stage: i + 1, lit: 4 * (i + 1), crack: i, tremor: true, burst: [0.5, 0.5, burst[0], burst[1]] });
    later(BEAT(0, 0, [18, 0.45]), 900);
    later(BEAT(1, 4, [26, 0.55]), 1400);
    later(BEAT(2, 7, [34, 0.65]), 1800);
    later(BEAT(3, 12, [44, 0.75]), 2150);
    later(BEAT(4, 16, [60, 0.9]), 2450);
    later(() => cue({ sound: 'pull_swell', overload: true, burst: [0.5, 0.5, 40, 0.6] }), 2550);
    later(() => emit(shopBurstParticles(window.innerWidth * 0.5, window.innerHeight * 0.5, 50, 0.8)), 2750);
    later(() => emit(shopBurstParticles(window.innerWidth * 0.5, window.innerHeight * 0.5, 70, 1.0)), 2950);
    later(climax, 3350);
    return () => { alive.current = false; clearLater(); };
  }, []);

  // Uhr: lässt die virtuelle Zeit mit Faktor 1 oder 5 laufen, führt fällige Zeitplan-Einträge aus und zieht die CSS-Animationen
  // des Reveals (Beben, Splitter, Banner, Sterne …) auf dasselbe Tempo.
  useEffect(() => {
    let last = performance.now(), lastAnim = 0;
    const id = setInterval(() => {
      const now = performance.now(), sp = speedRef.current;
      vt.current += (now - last) * sp; last = now;
      const due = ev.current.filter(e => e.at <= vt.current);
      if (due.length) {
        ev.current = ev.current.filter(e => e.at > vt.current);
        due.sort((a, b) => a.at - b.at);
        for (const e of due) { try { e.fn(); } catch {} }
      }
      if (rootRef.current && now - lastAnim > 50) {
        lastAnim = now;
        try { for (const a of rootRef.current.getAnimations({ subtree: true })) if (a.playbackRate !== sp) a.playbackRate = sp; } catch {}
      }
    }, 16);
    return () => clearInterval(id);
  }, []);

  // Tasten: Escape bricht die Animation ab (direkt zum Ergebnis, ein zweites Escape schließt), Leertaste schaltet ×5 um.
  // Die Handler sitzen im Capture und halten die Ereignisse an, damit ein fokussierter Knopf (PULL!) nicht erneut auslöst.
  useEffect(() => {
    const abort = () => {
      if (phaseRef.current === 'reveal') { closeRef.current(); return; }
      abortRef.current = true;
      if (climaxed.current) toReveal(); else climax();
    };
    const kd = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) abort(); }
      else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat && toggleRef.current) toggleRef.current(); }
    };
    const ku = (e) => { if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); } };
    window.addEventListener('keydown', kd, true);
    window.addEventListener('keyup', ku, true);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
    return () => { window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); };
  }, []);

  // Partikelfläche (ein unsichtbarer Dauer-Partikel hält die Schleife am Leben).
  useEffect(() => {
    const cv = partRef.current; if (!cv) return undefined;
    parts.current.push({ x: -9999, y: -9999, vx: 0, vy: 0, size: 1, color: '#ffffff', shape: 'circle', life: 1e12, decay: 0, rotation: 0, rotSpeed: 0, gravity: 0 });
    const stopp = window.ppPixelPartikel(cv, parts.current, { px: 3, tempo: () => speedRef.current });
    return () => stopp();
  }, []);

  // Szene auf grobem Raster (5 px je Kunstpixel): Dither-Einblendung, Dunst, Strahlen, Kreis/Säule bzw. Tunnel, Funken, Explosion.
  useEffect(() => {
    const cv = sceneRef.current; if (!cv) return undefined;
    const CELL = 5;
    const W = Math.max(40, Math.ceil(window.innerWidth / CELL)), H = Math.max(30, Math.ceil(window.innerHeight / CELL));
    cv.width = W; cv.height = H; cv.style.imageRendering = 'pixelated';
    const g = cv.getContext('2d');
    const img = g.createImageData(W, H);
    const buf = new Uint32Array(img.data.buffer);
    const c32 = (hex) => {
      const sn = window.ppSnap ? window.ppSnap(hex) : hex;
      const n = parseInt(String(sn).replace('#', ''), 16);
      return ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    };
    const BG = c32('#08060c'), HOT = c32('#f7f7ad'), GOLD = c32('#fad54a'), ORANGE = c32('#f9ac20');
    const CYAN = c32('#1aedff'), PINK = c32('#fb1ea9'), DIM = c32('#58238c'), RUNEDIM = c32('#405f8c'), WHITE = c32('#ffffff'), BLUE = c32('#4580f6');
    const HAZE = AV ? c32('#2d4362') : c32('#2b0b47');
    const RAY_HOT = AV ? WHITE : HOT, RAY_A = AV ? CYAN : GOLD, RAY_B = AV ? BLUE : ORANGE;
    const ang = new Float32Array(W * H), dist = new Float32Array(W * H);
    const rcx = W / 2, rcy = H * 0.5, maxD = Math.hypot(Math.max(rcx, W - rcx), Math.max(rcy, H - rcy));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      ang[i] = Math.atan2(y - rcy, x - rcx) + Math.PI;
      dist[i] = Math.hypot(x - rcx, y - rcy) / maxD;
    }
    const cxg = W / 2, cyg = Math.round(H * 0.8), rx = W * 0.3, ry = rx * 0.27, axisX = Math.round(W / 2);
    const plot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; buf[y * W + x] = c; };
    const bay = (x, y) => SHOP_BAYER[((y | 0) & 3) * 4 + ((x | 0) & 3)] / 16;
    const motes = Array.from({ length: 40 }, (_, i) => ({ a: Math.random() * 6.283, h: Math.random(), r0: W * 0.03 + Math.random() * W * 0.13, c: i % 4, u: Math.random(), k: i % 5 }));
    const MOTE = AV ? [CYAN, PINK, WHITE, BLUE] : [GOLD, HOT, CYAN, PINK];
    const GLYPH = [[[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]], [[-1, -1], [0, -1], [1, -1], [0, 0], [0, 1]], [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]];
    const RUNES = 20, PW = [0, 3, 5, 8, 11, 15, 22, 6];
    const blastDirs = Array.from({ length: 22 }, () => ({ a: Math.random() * Math.PI * 2, l: 0.45 + Math.random() * 0.55 }));
    // Risse: je Klick ein Paar Hauptbrüche in entgegengesetzte Richtungen (36° Versatz von Klick zu Klick) + gezackter Ring.
    const cracks = [0, 1, 2, 3, 4].map(i => shopMakeCracks(grid.w, grid.h, 0.2 + i * (Math.PI / 5) + (Math.random() - 0.5) * 0.3, 7 + i * 4.5));
    const cc = crackRef.current ? crackRef.current.getContext('2d') : null;
    if (crackRef.current) { crackRef.current.width = grid.w; crackRef.current.height = grid.h; }
    const snap = (hex) => (window.ppSnap ? window.ppSnap(hex) : hex);
    const CC = { dark: snap('#08060c'), gold: snap('#fad54a'), orange: snap('#f9ac20'), hot: snap('#f7f7ad'), white: snap('#ffffff') };
    // Mitte (in Rasterzellen) und halbe Breite des Siegels/der Karte
    const center = () => {
      const el = slotRef.current;
      if (!el) return [W / 2, H / 2, 20];
      const r = el.getBoundingClientRect();
      return [(r.left + r.width / 2) / CELL, (r.top + r.height / 2) / CELL, r.width / CELL / 2];
    };
    const perim = (u, h) => {                                     // Punkt auf einer Quadratbahn mit halber Kantenlänge h (u: 0…1)
      const t = u * 4, side = Math.floor(t) % 4, f = t - Math.floor(t);
      return side === 0 ? [-h + 2 * h * f, -h] : side === 1 ? [h, -h + 2 * h * f] : side === 2 ? [h - 2 * h * f, h] : [-h, h - 2 * h * f];
    };

    const draw = () => {
      const now = vt.current, st = S.current, tt = now - st.t0, ph = phaseRef.current, sp = speedRef.current;
      const [ccx, ccy, half] = center();
      const ov = (st.overload > 0 ? 1.8 : 1) * sp;      // Überladung × Tempo-Schalter (Inkremente pro Bild)
      // 1) Dither-Einblendung der Dunkelheit (die Shop-Seite scheint zuerst noch durch)
      const fade = Math.min(1, tt / 700);
      if (fade >= 1) buf.fill(BG);
      else { buf.fill(0); for (let i = 0; i < buf.length; i++) { const x = i % W, y = (i / W) | 0; if (fade > SHOP_BAYER[(y & 3) * 4 + (x & 3)] / 16) buf[i] = BG; } }
      // 2) Dunst um die Mitte (wächst mit der Stufe) + Strahlen (nur in der Enthüllung, weich eingeblendet)
      const hazeGain = ph === 'reveal' ? 0.5 : 0.18 + st.stage * 0.07;
      const rayK = ph === 'reveal' ? Math.min(1, (now - st.tReveal) / 900) : 0;
      const spin = tt * 0.00022;
      for (let i = 0; i < buf.length; i++) {
        const x = i % W, y = (i / W) | 0, b = SHOP_BAYER[(y & 3) * 4 + (x & 3)] / 16, dd = dist[i];
        if ((1 - dd) * hazeGain * 1.6 > b) buf[i] = HAZE;
        if (rayK > 0) {
          const a = (((ang[i] + spin) / (2 * Math.PI)) * 18) % 1;
          if (a < 0.5) { const inten = (1 - dd) * rayK * 0.95; if (inten > b) buf[i] = inten > 0.62 ? RAY_HOT : (a < 0.25 ? RAY_A : RAY_B); }
        }
      }
      if (!AV) {
        // 3a) Lichtsäule über dem Kreis (Breite folgt der Stufe)
        st.pw += (PW[Math.min(st.stage, 7)] - st.pw) * 0.3;
        const pw = st.pw;
        if (pw > 0.5) {
          for (let dx = -Math.ceil(pw); dx <= Math.ceil(pw); dx++) {
            const inten = 1 - Math.abs(dx) / (pw + 0.01);
            for (let y = 0; y < cyg; y++) {
              const v = inten * (0.55 + 0.45 * (y / cyg)) + (Math.abs(dx) < 1 ? 0.3 : 0);
              if (v > SHOP_BAYER[(y & 3) * 4 + ((axisX + dx) & 3)] / 16) plot(axisX + dx, y, inten > 0.65 ? HOT : (inten > 0.3 ? GOLD : ORANGE));
            }
          }
        }
        // 3b) Beschwörungskreis: Ringe zeichnen sich im Uhrzeigersinn, Runen zünden mit den Klicks
        const cp = Math.min(1, tt / 1300), rot = tt * 0.0004 * (1 + st.stage * 0.5);
        const ringCol = st.stage === 0 ? RUNEDIM : (st.stage >= 6 ? HOT : GOLD), innerCol = st.stage >= 3 ? CYAN : RUNEDIM;
        const ring = (rxr, col, thick) => {
          const end = cp * Math.PI * 2;
          for (let a = 0; a < end; a += 1 / Math.max(rxr, 1)) {
            const x = cxg + Math.cos(a - Math.PI / 2) * rxr, y = cyg + Math.sin(a - Math.PI / 2) * rxr * (ry / rx);
            plot(x, y, col); if (thick) plot(x, y + 1, col);
          }
        };
        ring(rx, ringCol, true); ring(rx * 0.84, innerCol, false); ring(rx * 0.5, ringCol, false);
        for (let k = 0; k < 36; k++) {                                   // Zacken zwischen den Ringen
          if (cp < k / 36) break;
          const a = -rot * 0.5 + (k / 36) * Math.PI * 2;
          for (let r = 0.86; r <= 0.98; r += 0.04) plot(cxg + Math.cos(a) * rx * r, cyg + Math.sin(a) * ry * r, k % 3 === 0 ? ringCol : DIM);
        }
        if (st.lit < st.litTarget) st.lit = Math.min(st.litTarget, st.lit + sp);
        for (let k = 0; k < RUNES; k++) {
          if (cp < (k + 1) / RUNES) break;
          const a = rot + (k / RUNES) * Math.PI * 2, x = cxg + Math.cos(a) * rx * 0.67, y = cyg + Math.sin(a) * ry * 0.67;
          const lit = k < st.lit, col = lit ? (k % 2 ? CYAN : GOLD) : DIM;
          for (const o of GLYPH[k % 4]) plot(x + o[0], y + o[1], col);
          if (lit && k === st.lit - 1) { plot(x, y - 3, HOT); plot(x, y + 3, HOT); plot(x - 3, y, HOT); plot(x + 3, y, HOT); }
        }
        // 3c) kreisende Funken: je höher die Stufe, desto mehr, schneller und enger an der Säule
        const active = Math.min(motes.length, st.stage * 7);
        for (let i = 0; i < active; i++) {
          const m = motes[i];
          m.a += (0.07 + 0.045 * st.stage) * ov; m.h += (0.012 + 0.004 * st.stage) * ov;
          if (m.h > 1) { m.h = 0; m.a = Math.random() * 6.283; m.r0 = W * 0.03 + Math.random() * W * 0.13; }
          const r = m.r0 * (1 - 0.55 * Math.min(1, st.stage / 6));
          const x = cxg + Math.cos(m.a) * r, y = cyg - m.h * cyg * 0.92 + Math.sin(m.a) * r * 0.25;
          const col = MOTE[m.c];
          plot(x, y, col); plot(x + 1, y, col); plot(x, y + 1, col); plot(x + 1, y + 1, col);
          plot(cxg + Math.cos(m.a - 0.35) * r, y + 2, DIM);
        }
        // 3d) Einschlag-Welle auf dem Kreisboden
        if (st.ripple) {
          const age = (now - st.ripple) / 750;
          if (age < 1) {
            const rr = age * 1.8;
            for (let a = 0; a < Math.PI * 2; a += 1 / (rx * Math.max(rr, 0.1))) {
              const x = cxg + Math.cos(a) * rx * rr, y = cyg + Math.sin(a) * ry * rr, c = ((Math.round(x) + Math.round(y)) & 1) ? WHITE : GOLD;
              plot(x, y, c); plot(x, y + 1, c); plot(x, y - 1, DIM);
            }
          }
        }
      } else if (ph !== 'reveal') {
        // 3e) Avatar: Tunnel aus Quadraten, die vom Siegel nach außen strömen (je Stufe schneller, in der Überladung am schnellsten)
        st.tun += 0.00032 * (1 + st.stage * 0.9) * ov * 66;   // ov enthält das Tempo
        const N = 7, frac = st.tun % 1, pulse = Math.floor(tt / 400);
        for (let k = 0; k < N; k++) {
          const f = (k + frac) / N, h = 6 + f * f * Math.max(W, H) * 0.8, inten = (1 - f * 0.85) * (0.55 + 0.1 * st.stage);
          const col = st.stage === 0 ? BLUE : (((k + pulse) & 1) ? CYAN : PINK), th = f < 0.4 ? 1 : 2;
          const x0 = Math.round(ccx - h), x1 = Math.round(ccx + h), y0 = Math.round(ccy - h), y1 = Math.round(ccy + h);
          for (let x = x0; x <= x1; x++) for (let q = 0; q < th; q++) {
            if (inten > bay(x, y0 + q)) plot(x, y0 + q, col);
            if (inten > bay(x, y1 - q)) plot(x, y1 - q, col);
          }
          for (let y = y0; y <= y1; y++) for (let q = 0; q < th; q++) {
            if (inten > bay(x0 + q, y)) plot(x0 + q, y, col);
            if (inten > bay(x1 - q, y)) plot(x1 - q, y, col);
          }
        }
        // 3f) Funken umrunden das Siegel auf einer Quadratbahn
        const active = Math.min(motes.length, st.stage * 8), dOrb = half * 1.35 + 3;
        for (let i = 0; i < active; i++) {
          const m = motes[i];
          m.u = (m.u + (0.012 + 0.006 * st.stage) * ov) % 1;
          const p = perim(m.u, dOrb + m.k * 0.6), t2 = perim((m.u + 0.97) % 1, dOrb + m.k * 0.6), col = MOTE[m.c];
          plot(ccx + p[0], ccy + p[1], col); plot(ccx + p[0] + 1, ccy + p[1], col); plot(ccx + p[0], ccy + p[1] + 1, col); plot(ccx + p[0] + 1, ccy + p[1] + 1, col);
          plot(ccx + t2[0], ccy + t2[1], DIM);
        }
      }
      // 4) Explosion: Druckwellenring mit Dither-Rand + Strahlen vom Zentrum nach außen (kein Vollbildblitz)
      if (st.blast) {
        const age = (now - st.blast) / 800;
        if (age < 1) {
          const maxR = Math.hypot(W, H) * 0.62, R = (1 - (1 - age) * (1 - age)) * maxR, th = 4 + age * 9;
          for (let a = 0; a < Math.PI * 2; a += 1 / Math.max(R * 0.8, 1)) {
            const cs = Math.cos(a), sn = Math.sin(a);
            for (let r = 0; r < th; r++) {
              const rr = R - r; if (rr < 0) break;
              const x = ccx + cs * rr, y = ccy + sn * rr, v = (1 - r / th) * (1 - age * 0.55) + 0.1;
              if (v > bay(x, y)) plot(x, y, r < th * 0.25 ? HOT : (r < th * 0.6 ? GOLD : ORANGE));
            }
          }
          for (const d of blastDirs) {
            const L = R * d.l, cs = Math.cos(d.a), sn = Math.sin(d.a);
            for (let u = R * 0.25; u < L; u += 1) {
              const x = ccx + cs * u, y = ccy + sn * u;
              if ((1 - u / (L + 1)) * (1 - age * 0.5) > bay(x, y)) plot(x, y, u < L * 0.5 ? HOT : GOLD);
            }
          }
        }
      }
      // 5) Licht, das durch die Risse nach außen bricht: Strahlen in Rissrichtung, länger mit jeder Stufe, in der Überladung am längsten
      if (ph === 'charge') {
        for (let i = 0; i < 5; i++) {
          const t = st.crack[i]; if (t < 0) continue;
          const grow = Math.min(1, (now - t) / 380), L = W * 0.06 * (1 + st.stage * 0.5) * (st.overload > 0 ? 2.1 : 1) * grow;
          for (const dir of cracks[i].dirs) {
            const cs = Math.cos(dir), sn = Math.sin(dir);
            for (let u = 0; u < L; u += 0.6) {
              const fall = 1 - u / L, hw = Math.max(0.5, fall * (0.9 + st.stage * 0.25));
              for (let o = -hw; o <= hw; o += 0.8) {
                const x = ccx + cs * u - sn * o, y = ccy + sn * u + cs * o;
                if (fall * 0.9 + 0.1 > bay(x, y)) plot(x, y, fall > 0.55 ? HOT : GOLD);
              }
            }
          }
        }
      }
      g.putImageData(img, 0, 0);
      // 6) Risse auf dem Kartenrücken/Siegel: dunkle Kontur, gedithertes Leuchten, heller Kern; die Spitze wächst als weißer Funke
      if (cc) {
        cc.clearRect(0, 0, grid.w, grid.h);
        if (ph === 'charge') {
          const over = st.overload > 0, stage = st.stage, tips = [], vis = [];
          for (let i = 0; i < 5; i++) {
            const t = st.crack[i]; if (t < 0) continue;
            const c = cracks[i], n = Math.max(1, Math.floor(Math.min(1, (now - t) / 380) * c.pts.length));
            for (let k = 0; k < n; k++) vis.push(c.pts[k]);
            if (n < c.pts.length) tips.push(c.pts[n - 1]);
          }
          cc.fillStyle = CC.dark;
          for (const p of vis) { cc.fillRect(p.x - 1, p.y, 1, 1); cc.fillRect(p.x + 1, p.y, 1, 1); cc.fillRect(p.x, p.y - 1, 1, 1); cc.fillRect(p.x, p.y + 1, 1, 1); }
          if (stage >= 2) {                                           // Leuchten: jedes zweite Randpixel in Orange
            cc.fillStyle = CC.orange;
            for (const p of vis) if (((p.x + p.y) & 1) === 0) { cc.fillRect(p.x - 1, p.y, 1, 1); cc.fillRect(p.x + 1, p.y, 1, 1); cc.fillRect(p.x, p.y - 1, 1, 1); cc.fillRect(p.x, p.y + 1, 1, 1); }
          }
          cc.fillStyle = (over || stage >= 3) ? CC.hot : CC.gold;
          for (const p of vis) { cc.fillRect(p.x, p.y, 1, 1); if (stage >= 4 && p.r < 10) cc.fillRect(p.x + 1, p.y, 1, 1); }
          cc.fillStyle = CC.white;
          for (const p of tips) cc.fillRect(p.x, p.y, 2, 2);
          if (tips.length) {                                          // Funken sprühen an den wachsenden Spitzen
            const r = crackRef.current.getBoundingClientRect(), sp = [];
            for (const p of tips) for (let q = 0; q < 2; q++) sp.push({ x: r.left + (p.x + 0.5) * r.width / grid.w, y: r.top + (p.y + 0.5) * r.height / grid.h,
              vx: (Math.random() - 0.5) * 6, vy: -1 - Math.random() * 3, size: 4, color: Math.random() < 0.5 ? '#fad54a' : '#f7f7ad', shape: 'spark',
              life: 1, decay: 0.07, gravity: 0.15, rotation: 0, rotSpeed: 0 });
            emit(sp);
          }
        }
      }
    };
    draw();
    const id = setInterval(draw, 66);
    return () => clearInterval(id);
  }, []);

  const click = () => {
    if (phase === 'charge') { climax(); return; }
    if (phase === 'shatter') { toReveal(); return; }
    if (canClose) onClose();
  };
  // Funkeln: feste Plätze um die Karte (langsames Blinken per steps).
  const STARS = [[-62, 12], [-74, 40], [-58, 70], [-70, 98], [58, 8], [72, 36], [60, 66], [74, 92], [-34, -4], [34, -2], [-20, 108], [22, 106]];
  const ab = (n, base) => (n > 0 ? base + (n % 2 ? '-a' : '-b') : '');

  return (
    <div ref={rootRef} className={'pull-fx pull-fx-ph-' + phase + (AV ? ' pull-fx-avatar' : '')} onClick={click}>
      <canvas ref={sceneRef} className="pull-fx-scene" />
      <canvas ref={partRef} className="pull-fx-burst" />
      <div className="pull-fx-hud" onClick={e => e.stopPropagation()}>
        <button type="button" tabIndex={-1} className={'pull-fx-hud-btn' + (fast ? ' pull-fx-hud-on' : '')} onClick={() => onToggleFast && onToggleFast()}>
          SPACE: SPEED x5 {fast ? 'ON' : 'OFF'}
        </button>
        <span className="pull-fx-hud-key">ESC: SKIP</span>
      </div>
      <div className={'pull-fx-stage ' + ab(quake, S.current.bigQuake ? 'pull-fx-bquake' : 'pull-fx-quake')} onClick={e => e.stopPropagation()}>
        {phase === 'reveal' && (
          <div className="pull-fx-banner">
            <span key={sheen} className={'pull-fx-sheen ' + ab(sheen, 'pull-fx-sheen')} />
            <span className="pull-fx-banner-text">{reveal.isNew === false ? 'RANK UP!' : 'NEW PULL!'}</span>
          </div>
        )}
        <div ref={slotRef} className={'pull-fx-cardslot' + (AV ? ' pull-fx-slot-sq' : '')}>
          {phase === 'charge' && (
            <div className={'pull-fx-tremor ' + ab(tremor, 'pull-fx-trem') + (overload ? ' pull-fx-trem-hard' : '')}>
              <img src={backUrl} className={'pull-fx-back' + (AV ? ' pull-fx-back-sq' : '')} draggable={false} />
              <canvas ref={crackRef} className="pull-fx-cracks" />
            </div>
          )}
          {phase === 'shatter' && (
            <div className={'pull-fx-shards' + (AV ? ' pull-fx-shards-sq' : '')}
              style={{ '--cols': NC, '--rows': NR, '--c1': NC - 1, '--r1': NR - 1, '--img': 'url(' + backUrl + ')' }}>
              {shards.map((s, i) => (
                <span key={i} className="pull-fx-shard" style={{ '--col': s.col, '--row': s.row, '--dx': s.dx + 'px', '--dy': s.dy + 'px', animationDelay: s.d + 'ms' }} />
              ))}
            </div>
          )}
          {phase === 'reveal' && (
            <React.Fragment>
              {rankUp && oldSrc
                ? <div className={'pull-fx-front' + (AV ? ' pull-fx-front-sq' : '')}><ShopRankSwap oldSrc={oldSrc} newSrc={frontSrc} t0Ref={swapT0} vt={vt} dur={SWAP_DUR} sq={AV} /></div>
                : AV
                ? <div className="pull-fx-front pull-fx-front-sq"><ShopMosaic src={frontSrc} fast={fast} /></div>
                : <div className="pull-fx-front"><img src={frontSrc} draggable={false} /></div>}
              {STARS.map((s, i) => (
                <span key={i} className="pull-fx-star" style={{ left: s[0] + '%', top: s[1] + '%', animationDelay: (i * 160) + 'ms' }} />
              ))}
            </React.Fragment>
          )}
        </div>
        {phase === 'reveal' && (
          <React.Fragment>
            {reveal.label && <div className="pull-fx-label">{reveal.label}</div>}
            {reveal.subtitle && (!rankUp || upDone) && <div className="pull-fx-subtitle">{reveal.subtitle}</div>}
            <button className={'btn pull-fx-btn' + (canClose ? ' pull-fx-btn-on' : '')} disabled={!canClose}
              onClick={(e) => { e.stopPropagation(); onClose(); }}>NICE!</button>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

// Raster, das nur die ersten Kacheln rendert und beim Scrollen nachlädt: ~220 Avatar-Kacheln auf einmal
// (DOM, Bilder, Styles) kosteten beim Reiterwechsel spürbar Zeit. Der Wächter am Ende lädt nach, sobald er
// (mit Vorlauf) in den Sichtbereich des scrollenden Elternelements kommt.
function ShopLazyGrid({ items, renderItem, className, resetKey, step = 48 }) {
  const [limit, setLimit] = useState(step);
  const sentinel = useRef(null);
  useEffect(() => { setLimit(step); }, [resetKey]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || limit >= items.length || typeof IntersectionObserver === 'undefined') return undefined;
    let root = el.parentElement;
    while (root && root !== document.body) {
      const oy = getComputedStyle(root).overflowY;
      if (oy === 'auto' || oy === 'scroll') break;
      root = root.parentElement;
    }
    if (root === document.body) root = null;
    const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) setLimit(l => l + step); },
      { root, rootMargin: '0px 0px 700px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [limit, items.length]);
  return (
    <React.Fragment>
      <div className={className}>{items.slice(0, limit).map(renderItem)}</div>
      {limit < items.length && <div ref={sentinel} style={{ height: 1 }} />}
    </React.Fragment>
  );
}

function ShopScreen() {
  const { user, setUser, setScreen, notify, setBgmMode } = useContext(AppContext);

  // Switch to bgm_shop.mp3 while the shop is mounted; restore the
  // menu track on unmount. Mirror of PlayScreen's gameState-driven
  // bgmMode effect — keeping the policy local to each screen avoids
  // a screen-name → mode map in App that has to stay in sync as
  // screens are added.
  useEffect(() => {
    if (!setBgmMode) return;
    setBgmMode('shop');
    return () => setBgmMode('menu');
  }, [setBgmMode]);

  const [catalog, setCatalog] = useState(null);
  const [owned, setOwned] = useState({ avatar: [], sleeve: [], board: [], skin: [] });
  // Kopien über das Original hinaus = Rang des Rahmens (1 Silber … maxDupes Obsidian), je Item; Duplikate beim Ziehen steigern ihn
  const [dupes, setDupes] = useState({ avatar: {}, sleeve: {}, skin: {} });
  // Besessene Items außerhalb des Shop-Pools (Standard-/Gegner-Avatare, Standard-/Gegner-Sleeves, exklusive Skins): nur als Kopie ziehbar
  const [extras, setExtras] = useState({ avatar: [], sleeve: [], skin: [] });
  const [maxDupes, setMaxDupes] = useState(8);
  const [structureCatalog, setStructureCatalog] = useState(null); // { decks, price, randomPrice, defaultDeckId }
  // Gegner-Sleeves (cpu-sleeves.js): nicht käuflich, fünf Siege gegen die CPU schalten sie frei.
  const [cpuSleeves, setCpuSleeves] = useState({ need: 5, sleeves: [] });
  // Gegner-Avatare (cpu-avatars.js): nicht käuflich, der erste Sieg gegen die CPU schaltet das Portrait frei.
  const [cpuAvatars, setCpuAvatars] = useState({ need: 1, avatars: [] });
  // Boosterpacks (app-booster.jsx): Katalog aus GET /api/boosters, offenes (gekauftes, noch nicht eingefordertes) Pack aus GET /api/boosters/pending
  const [boosters, setBoosters] = useState(null);      // { price, packs: [{ id, name, tagline, variants }] }
  const wheelClaimRef = useRef(null);
  const [wheelLock, setWheelLock] = useState(false);   // Glücksrad-Ergebnis mit ungeöffneten Packs: Shop kann nicht verlassen/gewechselt werden
  const [pendingPacks, setPendingPacks] = useState(null); // [{ id, packId, variantId, cards: [{ name, rarity }], sold }] (alle offenen Packs, Kaufreihenfolge) | null
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [tab, setTab] = useState('skins');
  const [skinFilter, setSkinFilter] = useState('');
  // ×5-Modus für die Pull-Animationen (auch per Leertaste im Reveal umschaltbar), pro Gerät gemerkt
  const [fastPull, setFastPull] = useState(() => { try { return localStorage.getItem('pp_pull_fast') === '1'; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem('pp_pull_fast', fastPull ? '1' : '0'); } catch {} }, [fastPull]);
  const [collFilter, setCollFilter] = useState('all'); // Sammlungsansicht: 'all' | 'owned' | 'missing'
  const [selected, setSelected] = useState(null); // { type, id }
  const [celebration, setCelebration] = useState(null); // { cx, cy } or null
  const [randomReveal, setRandomReveal] = useState(null); // { imgUrl, label, subtitle } or null
  // Das Ergebnis eines Pulls (Besitz, Kopien, Zähler) wird erst NACH der Pull-Animation angewendet — sonst verrät der Zähler im Hintergrund
  // schon vorher, dass etwas Neues gezogen wurde. Beim Schließen des Reveals (oder Verlassen des Shops) wird es nachgetragen.
  const [countBump, setCountBump] = useState(0);   // Zähler für die „+1!“-Animation am Sammlungszähler
  const pendingPull = useRef(null);
  const flushPull = () => { const f = pendingPull.current; pendingPull.current = null; if (f) f(); };
  useEffect(() => () => { flushPull(); }, []);
  const [hoverDeckCard, setHoverDeckCard] = useState(null); // cover card name being previewed
  const [hoverSkin, setHoverSkin] = useState(null); // { skinName, heroName } being previewed
  // Skin ids currently flipped to show the original Hero art instead of the
  // skin art (toggled per-card via the Hero/Skin button under each tile).
  const [skinShowHero, setSkinShowHero] = useState(() => new Set());
  const toggleSkinHero = (id) => setSkinShowHero(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  // Tutorial 5 is where Antonia reveals her name in-story — until that
  // tutorial is cleared we call the shopkeep "Raccoon Shopkeep" instead.
  const [tutorial5Cleared, setTutorial5Cleared] = useState(false);
  // Speech bubble state. `key` forces the DOM node to remount on each
  // bubble so the bubble animation replays from 0. `text` is the message;
  // `chatter` flags long-form idle chatter so the bubble can wrap and
  // hang around longer than the quick "Khekhekhe!" purchase pop.
  const [bubble, setBubble] = useState({ visible: false, key: 0, text: 'Khekhekhe!', chatter: false });
  const bubbleTimerRef = useRef(null);
  // Timestamp of last purchase; gates idle chatter so Antonia pipes down
  // right after a sale instead of talking over the "Khekhekhe!" pop.
  const lastPurchaseAtRef = useRef(0);

  useEffect(() => {
    (async () => {
      try {
        const [catData, ownData, structData, cpuData, cpuAvData, boosterData, pendData] = await Promise.all([
          api('/shop/catalog'),
          api('/shop/owned'),
          api('/shop/structure-decks'),
          api('/shop/cpu-sleeves').catch(() => null),
          api('/shop/cpu-avatars').catch(() => null),
          api('/boosters').catch(() => null),
          api('/boosters/pending').catch(() => null),
        ]);
        if (boosterData) setBoosters(boosterData);
        // Wiederaufnahme: ein gekauftes, noch nicht eingefordertes Pack liegt offen -> Pack-Ansicht sofort fortsetzen
        const pendList = pendData && (pendData.packs && pendData.packs.length ? pendData.packs : (pendData.pending ? [pendData.pending] : null));
        if (pendList) { setPendingPacks(pendList); setTab('boosters'); }
        setCatalog(catData);
        setOwned(ownData.owned);
        setDupes({ avatar: {}, sleeve: {}, skin: {}, ...(ownData.dupes || {}) });
        if (ownData.maxDupes) setMaxDupes(ownData.maxDupes);
        setExtras({ avatar: [], sleeve: [], skin: [], ...(ownData.extras || {}) });
        setStructureCatalog(structData);
        if (cpuData) setCpuSleeves(cpuData);
        if (cpuAvData) setCpuAvatars(cpuAvData);
      } catch (e) { notify(e.message, 'error'); }
      setLoading(false);
    })();
  }, []);

  // Fetch tutorial completion list to gate the shopkeep's displayed name.
  // Piggy-backs on the existing `get_tutorials` socket endpoint — no new
  // server wiring needed.
  useEffect(() => {
    const onList = (list) => {
      const t5 = (list || []).find(t => t.num === 5);
      setTutorial5Cleared(!!t5?.completed);
    };
    socket.on('tutorial_list', onList);
    socket.emit('get_tutorials');
    return () => socket.off('tutorial_list', onList);
  }, []);

  // Fires the "Khekhekhe!" speech bubble + celebration + SFX trio that
  // every purchase path shares. Centralized so adding a new buy handler
  // automatically gets the shopkeep reaction.
  const triggerPurchaseFanfare = useCallback((pos, opt) => {
    // Pulls: Konfetti und Klang liefert der Reveal (ShopPullReveal) selbst.
    if (!(opt && opt.pull)) {
      setCelebration(pos);
      if (window.playSFX) window.playSFX('shop_purchase');
    }
    lastPurchaseAtRef.current = Date.now();
    setBubble(prev => ({ visible: true, key: prev.key + 1, text: 'Khekhekhe!', chatter: false }));
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => {
      setBubble(prev => ({ ...prev, visible: false }));
    }, 1400);
  }, []);
  useEffect(() => () => { if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current); }, []);

  // Idle chatter. Every 4-10s (random), if it's been >10s since a purchase
  // AND no bubble is already on screen, Antonia pipes up with a random
  // line. Post-tutorial-5 she has two extra lines that name-drop the
  // player directly.
  useEffect(() => {
    const BASE_LINES = [
      "Oi, ya gotta gimme some of dose coins or what?",
      "Look-see here, I got da nicest stuffs for ya!",
      "Ya brought me some pretty Smug Coins? Gimme gimme gimme!",
      "Hurry up already, will ya?!",
    ];
    const REVEALED_LINES = [
      "Oh, it's you! C'mon, minion, gimme your Coins already!",
      "Khekhe - looks like the investment'll pay off now, eh?",
    ];
    let cancelled = false;
    let idleTimer = null;
    const scheduleNext = () => {
      if (cancelled) return;
      const delay = 4000 + Math.random() * 6000;
      idleTimer = setTimeout(() => {
        if (cancelled) return;
        const quietEnough = Date.now() - lastPurchaseAtRef.current > 10000;
        if (quietEnough) {
          const pool = tutorial5Cleared ? [...BASE_LINES, ...REVEALED_LINES] : BASE_LINES;
          const text = pool[Math.floor(Math.random() * pool.length)];
          setBubble(prev => {
            // Don't stomp on a currently-visible bubble (purchase pop or
            // prior chatter still fading out).
            if (prev.visible) return prev;
            return { visible: true, key: prev.key + 1, text, chatter: true };
          });
          if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
          bubbleTimerRef.current = setTimeout(() => {
            setBubble(prev => ({ ...prev, visible: false }));
          }, 3600);
        }
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => { cancelled = true; if (idleTimer) clearTimeout(idleTimer); };
  }, [tutorial5Cleared]);

  const refreshStructures = async () => {
    try { const sd = await api('/shop/structure-decks'); setStructureCatalog(sd); } catch {}
  };

  const buyStructureDeck = async (structureId, e) => {
    if (e) e.stopPropagation();
    if (buying || !structureCatalog) return;
    if (!((user.sc || 0) >= structureCatalog.price)) { notify('Not enough 🪙!', 'error'); return; }
    const pos = e ? getItemCenter(e) : { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    setBuying(true);
    try {
      const data = await api('/shop/buy-structure-deck', { method: 'POST', body: JSON.stringify({ structureId }) });
      setUser(u => ({ ...u, sc: data.sc }));
      triggerPurchaseFanfare(pos);
      await refreshStructures();
    } catch (e2) { notify(e2.message, 'error'); }
    setBuying(false);
  };

  const buyRandomStructureDeck = async (e) => {
    if (buying || !structureCatalog) return;
    if (!((user.sc || 0) >= structureCatalog.randomPrice)) { notify('Not enough 🪙!', 'error'); return; }
    const pos = e ? getItemCenter(e) : { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    setBuying(true);
    setRandomReveal({ pending: true, kind: 'card' });   // die Inszenierung startet sofort, das Ergebnis kommt nach
    try {
      const data = await api('/shop/buy-random-structure-deck', { method: 'POST' });
      setUser(u => ({ ...u, sc: data.sc }));
      triggerPurchaseFanfare(pos, { pull: true });
      setRandomReveal({
        imgUrl: (data.coverCard && window.cardImageUrl) ? (window.cardImageUrl(data.coverCard) || '/cardback.png') : '/cardback.png',
        label: data.name,
        subtitle: 'New Structure Deck!',
      });
      await refreshStructures();
    } catch (e2) { setRandomReveal(null); notify(e2.message, 'error'); }
    setBuying(false);
  };

  const pickStructureAsDefault = async (sampleDeckId) => {
    try {
      await api('/decks/set-default-sample', { method: 'POST', body: JSON.stringify({ sampleDeckId }) });
      setUser(u => ({ ...u, defaultSampleDeckId: sampleDeckId }));
      await refreshStructures();
      if (window.playSFX) window.playSFX('ui_click');
      notify('Set as default deck!', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };

  // Equip an owned avatar / sleeve / board straight from the shop, so the
  // user doesn't have to detour through the profile screen. Mirrors the
  // quickSave* helpers in ProfileScreen but uses the ShopScreen's user
  // context. Board is stored as a plain id; avatar/sleeve as the asset URL.
  const equipItem = async (type, id) => {
    let avatar = user.avatar;
    let cardback = user.cardback;
    let board = user.board || null;
    if (type === 'avatar') avatar = '/data/shop/avatars/' + id + '.png';
    else if (type === 'sleeve') cardback = '/data/shop/sleeves/' + id + '.png';
    else if (type === 'board') board = id;
    else return;
    try {
      const data = await api('/profile', { method: 'PUT', body: JSON.stringify({
        color: user.color || '#66b6ff', avatar, cardback, bio: user.bio || '', board,
      })});
      setUser(data.user);
      if (type === 'avatar') window.ppAvatarRankForget(user.username);
      if (window.playSFX) window.playSFX('ui_click');
    } catch (e) { notify(e.message, 'error'); }
  };

  // What is currently equipped? Used to label / highlight the active item.
  const isEquipped = (type, id) => {
    if (type === 'avatar') return user.avatar === '/data/shop/avatars/' + id + '.png';
    if (type === 'sleeve') return user.cardback === '/data/shop/sleeves/' + id + '.png';
    if (type === 'board')  return user.board === id;
    return false;
  };

  const toggleSelect = (type, id) => {
    setSelected(prev => (prev && prev.type === type && prev.id === id) ? null : { type, id });
  };

  // Get center coords of the clicked button's parent .shop-item
  const getItemCenter = (e) => {
    const item = e.target.closest('.shop-item') || e.target.closest('.shop-random-wrap')
      || e.target.closest('.shop-gacha') || e.target.closest('.shop-coll-head');
    if (item) {
      const r = item.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    }
    return { cx: e.clientX, cy: e.clientY };
  };

  const buyItem = async (itemType, itemId, price, e) => {
    if (e) e.stopPropagation();
    if (buying) return;
    if (!((user.sc || 0) >= price)) { notify('Not enough 🪙!', 'error'); return; }
    const pos = e ? getItemCenter(e) : { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    setBuying(true);
    try {
      const data = await api('/shop/buy', { method: 'POST', body: JSON.stringify({ itemType, itemId }) });
      setOwned(prev => ({ ...prev, [itemType]: [...prev[itemType], itemId] }));
      setUser(u => ({ ...u, sc: data.sc }));
      triggerPurchaseFanfare(pos);
    } catch (e) { notify(e.message, 'error'); }
    setBuying(false);
  };

  // Text zum Rang einer Kopienzahl: „Gold Frame“ usw.
  const frameName = (d) => { const i = window.ppRankFrames ? window.ppRankFrames.rankOf(d) : null; return i == null ? '' : window.ppRankFrames.RANKS[i].name + ' Frame'; };

  const buyRandomSkin = async (e) => {
    if (buying) return;
    const rp = catalog?.randomPrices?.skin;
    if (!((user.sc || 0) >= rp)) { notify('Not enough 🪙!', 'error'); return; }
    const pos = e ? getItemCenter(e) : { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    setBuying(true);
    setRandomReveal({ pending: true, kind: 'card' });
    try {
      const data = await api('/shop/buy-random-skin', { method: 'POST' });
      pendingPull.current = () => {
        if (data.isNew) setCountBump(n => n + 1);
        if (data.isNew) setOwned(prev => ({ ...prev, skin: [...prev.skin, data.skinName] }));
        else setDupes(prev => ({ ...prev, skin: { ...prev.skin, [data.skinName]: data.dupes } }));
      };
      setUser(u => ({ ...u, sc: data.sc }));
      triggerPurchaseFanfare(pos, { pull: true });
      setRandomReveal({
        // Skin-Karten bekommen den Rahmen über `?rahmen=N` (der Karten-Shim backt ihn ein)
        imgUrl: '/cards/skins/' + encodeURIComponent(data.skinName) + '.png' + (data.dupes > 0 ? '?rahmen=' + data.dupes : ''),
        label: data.skinName,
        subtitle: data.isNew ? data.heroName : data.heroName + ' · ' + frameName(data.dupes) + '!',
        kind: 'card', isNew: data.isNew, dupes: data.dupes,
      });
    } catch (e) { flushPull(); setRandomReveal(null); notify(e.message, 'error'); }
    setBuying(false);
  };

  const buyRandom = async (itemType, e) => {
    if (buying) return;
    const rp = catalog?.randomPrices?.[itemType];
    if (!((user.sc || 0) >= rp)) { notify('Not enough 🪙!', 'error'); return; }
    const pos = e ? getItemCenter(e) : { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    setBuying(true);
    const kind = itemType === 'avatar' ? 'avatar' : 'card';   // Avatare sind quadratisch und haben eine eigene Inszenierung
    setRandomReveal({ pending: true, kind });
    try {
      const data = await api('/shop/buy-random', { method: 'POST', body: JSON.stringify({ itemType }) });
      pendingPull.current = () => {
        if (data.isNew) setCountBump(n => n + 1);
        if (data.isNew) setOwned(prev => ({ ...prev, [itemType]: [...prev[itemType], data.itemId] }));
        else setDupes(prev => ({ ...prev, [itemType]: { ...prev[itemType], [data.itemId]: data.dupes } }));
        if (itemType === 'avatar') window.ppAvatarRankForget(user.username);   // Rang des getragenen Avatars kann gestiegen sein
      };
      setUser(u => ({ ...u, sc: data.sc }));
      triggerPurchaseFanfare(pos, { pull: true });
      const subdir = itemType === 'avatar' ? 'avatars' : 'sleeves';
      const noun = itemType === 'avatar' ? 'Avatar' : 'Sleeve';
      setRandomReveal({
        // Start-/Gegner-Items kommen mit ihrer eigenen Bild-URL und ihrem Namen vom Server (`data.extra`)
        imgUrl: data.extra && data.extra.src ? data.extra.src : '/data/shop/' + subdir + '/' + encodeURIComponent(data.itemId) + '.png',
        label: data.extra && data.extra.name ? data.extra.name : (itemType === 'sleeve' ? ((catalog.sleeves || []).find(s => s.id === data.itemId)?.name || null) : null),
        subtitle: data.isNew ? 'New ' + noun + '!' : frameName(data.dupes) + '! (' + data.dupes + '/' + maxDupes + ')',
        kind, isNew: data.isNew, dupes: data.dupes, frameKind: itemType,        // Rahmen wird beim Anzeigen eingebacken (useFramedSrc)
      });
    } catch (e) { flushPull(); setRandomReveal(null); notify(e.message, 'error'); }
    setBuying(false);
  };

  // Boosterpacks kaufen (20 SC je Pack, `count` Stück in einer Buchung): der Server würfelt je Pack die 9 Karten und speichert sie als offene Packs; danach öffnet
  // die Vollbild-Ansicht (BoosterOpening) alle auf einmal. Sind schon Packs offen, liefert die Antwort diese (kaufen ist dann nicht erlaubt) und die Ansicht wird fortgesetzt.
  const buyBooster = async (packId, count) => {
    if (buying || pendingPacks) return;
    const price = boosters && boosters.price != null ? boosters.price : 20;
    const n = count > 0 ? count : 1;
    if (!((user.sc || 0) >= price * n)) { notify('Not enough 🪙!', 'error'); return; }
    setBuying(true);
    try {
      const r = await window.ppBoosterApi.buy(packId, n);
      const got = r.data && (r.data.packs && r.data.packs.length ? r.data.packs : (r.data.pending ? [r.data.pending] : null));
      if (got) setPendingPacks(got);
      if (r.ok) {
        if (r.data.sc != null) setUser(u => ({ ...u, sc: r.data.sc }));
        triggerPurchaseFanfare({ cx: window.innerWidth / 2, cy: window.innerHeight / 2 }, { pull: true });
      } else if (!got) notify((r.data && r.data.error) || 'Purchase failed', 'error');
    } catch (e) { notify(e.message, 'error'); }
    setBuying(false);
  };

  if (loading || !catalog) {
    return <div className="screen-center"><div className="pixel-font" style={{ color: 'var(--accent)', animation: 'pulse 1.5s infinite' }}>Loading shop...</div></div>;
  }

  // Preise kommen AUSSCHLIESSLICH vom Server (SHOP_PRICES / RANDOM_PRICES
  // in server.js). Bis v1383 standen hier Rueckfallwerte, die bei jeder
  // Preisaenderung mitgezogen werden mussten. Fehlt ein Preis, ist der
  // Knopf gesperrt (`!(sc >= undefined)` ist wahr).
  const prices = catalog.prices || {};
  const randomPrices = catalog.randomPrices || {};
  const ownedSet = {
    avatar: new Set(owned.avatar),
    sleeve: new Set(owned.sleeve),
    board: new Set(owned.board),
    skin: new Set(owned.skin),
  };

  const isSelected = (type, id) => selected && selected.type === type && selected.id === id;

  // Nur noch Boards: Skins, Avatare und Sleeves gibt es ausschließlich per Pull (renderGachaPage).
  const renderItemGrid = (items, type, imgBase) => {
    if (items.length === 0) return <div className="shop-empty">No items available yet</div>;
    return (
      <React.Fragment>
        <div className="shop-grid">
          {items.map(item => {
            const isOwned = ownedSet[type].has(item.id);
            const equipped = isOwned && isEquipped(type, item.id);
            const sel = !isOwned && isSelected(type, item.id);
            return (
              <div key={item.id} className={'shop-item' + (type === 'avatar' ? ' shop-avatar-item' : '') + (isOwned ? ' shop-owned' : '') + (equipped ? ' shop-equipped' : '') + (sel ? ' shop-selected' : '')}
                onClick={() => isOwned ? (!equipped && equipItem(type, item.id)) : toggleSelect(type, item.id)}>
                {/* v1468: Zierrahmen (Eckschnoerkel), s. style.css „SHOP-KACHELN: ZIERRAHMEN" */}
                <span className="shop-item-zier" aria-hidden="true" />
                <div className="shop-item-img-wrap">
                  <img src={imgBase + encodeURIComponent(item.file)} draggable={false} />
                  {equipped ? <div className="shop-owned-badge shop-equipped-badge">EQUIPPED</div>
                    : isOwned ? <div className="shop-owned-badge">OWNED</div> : null}
                </div>
                {item.name && <div className="shop-item-name" title={item.name}>{item.name}</div>}
                {!isOwned && (
                  <button className="btn shop-buy-btn" disabled={buying || !((user.sc || 0) >= prices[type])}
                    onClick={(e) => buyItem(type, item.id, prices[type], e)}>
                    <img src="/data/sc.png" className="shop-sc-icon" /> {prices[type]}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </React.Fragment>
    );
  };

  // Gegner-Sleeves: Trophäen aus dem Singleplayer. Freigeschaltete lassen sich
  // ausrüsten wie gekaufte; gesperrte zeigen den Fortschritt gegen ihre CPU.
  // Noch unbekannte Gegner bleiben verdeckt, damit nichts vorweggenommen wird.
  // Sie erscheinen im Filter-Reiter „OPPONENTS“ neben ALL / OWNED / MISSING (Reiter „Sleeves“ bzw. „Avatars“).
  const renderCpuSleeves = () => {
    const all = cpuSleeves.sleeves || [];
    const list = all;
    if (all.length === 0) return <div className="shop-empty">No opponent sleeves available yet</div>;
    const need = cpuSleeves.need || 5;
    const earned = all.filter(it => it.unlocked).length;
    return (
      <React.Fragment>
        <div className="shop-random-wrap shop-cpu-embedded">
          <div className="shop-cpu-sleeves-intro">🏆 Every CPU opponent plays with its own sleeve. Defeat an opponent {need} times to claim it!</div>
          <span className="shop-random-hint">{earned} / {all.length} earned</span>
        </div>
        <div className="shop-grid">
          {list.map(item => {
            const isOwned = item.unlocked;
            const equipped = isOwned && isEquipped('sleeve', item.id);
            const hidden = !isOwned && !item.opponentKnown;
            return (
              <div key={item.id} className={'shop-item shop-cpu-sleeve' + (isOwned && dupes.sleeve[item.id] > 0 ? ' shop-item-ranked' : '') + (isOwned ? ' shop-owned' : ' shop-unowned-skin') + (equipped ? ' shop-equipped' : '') + (hidden ? ' shop-cpu-sleeve-hidden' : '')}
                onClick={() => isOwned && !equipped && equipItem('sleeve', item.id)}>
                <span className="shop-item-zier" aria-hidden="true" />
                <div className="shop-item-img-wrap">
                  {isOwned && dupes.sleeve[item.id] > 0
                    ? <FramedImg src={'/data/shop/sleeves/' + encodeURIComponent(item.file)} kind="sleeve" dupes={dupes.sleeve[item.id]} draggable={false} title={frameName(dupes.sleeve[item.id])} />
                    : <img src={'/data/shop/sleeves/' + encodeURIComponent(item.file)} draggable={false} className={isOwned ? '' : 'shop-skin-locked'} />}
                  {equipped ? <div className="shop-owned-badge shop-equipped-badge">EQUIPPED</div>
                    : isOwned ? <div className="shop-owned-badge">OWNED</div> : (
                      <div className="shop-lock-overlay">
                        <span className="shop-lock-badge" aria-label="Locked">🔒</span>
                      </div>
                    )}
                </div>
                <div className="shop-item-name" title={hidden ? '???' : item.name}>{hidden ? '???' : item.name}</div>
                {!isOwned && (
                  <div className="shop-cpu-progress" title={hidden ? 'Unlock this opponent in Singleplayer first' : 'Defeat ' + (item.middleHero || item.opponent) + ' ' + need + ' times'}>
                    <div className="shop-cpu-progress-label">{hidden ? 'Unknown opponent' : 'vs. ' + (item.middleHero || item.opponent)}</div>
                    <div className="shop-cpu-progress-bar"><span style={{ width: Math.round(100 * item.wins / need) + '%' }} /></div>
                    <div className="shop-cpu-progress-count">{item.wins} / {need} wins</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </React.Fragment>
    );
  };

  const renderCpuAvatars = () => {
    const all = cpuAvatars.avatars || [];
    const list = all;
    if (all.length === 0) return <div className="shop-empty">No opponent avatars available yet</div>;
    const need = cpuAvatars.need || 1;
    const earned = all.filter(it => it.unlocked).length;
    return (
      <React.Fragment>
        <div className="shop-random-wrap shop-cpu-embedded">
          <div className="shop-cpu-sleeves-intro">🏆 Every CPU opponent has a portrait. Defeat an opponent {need === 1 ? 'once' : need + ' times'} to claim it as your avatar!</div>
          <span className="shop-random-hint">{earned} / {all.length} earned</span>
        </div>
        <div className="shop-grid">
          {list.map(item => {
            const isOwned = item.unlocked;
            const equipped = isOwned && isEquipped('avatar', item.id);
            const hidden = !isOwned && !item.opponentKnown;
            return (
              <div key={item.id} className={'shop-item shop-avatar-item shop-sq-item shop-cpu-sleeve' + (isOwned && dupes.avatar[item.id] > 0 ? ' shop-item-ranked' : '') + (isOwned ? ' shop-owned' : ' shop-unowned-skin') + (equipped ? ' shop-equipped' : '') + (hidden ? ' shop-cpu-sleeve-hidden' : '')}
                onClick={() => isOwned && !equipped && equipItem('avatar', item.id)}>
                <span className="shop-item-zier" aria-hidden="true" />
                <div className="shop-item-img-wrap">
                  {isOwned && dupes.avatar[item.id] > 0
                    ? <FramedImg src={'/data/shop/avatars/' + encodeURIComponent(item.file)} kind="avatar" dupes={dupes.avatar[item.id]} draggable={false} title={frameName(dupes.avatar[item.id])} />
                    : <img src={'/data/shop/avatars/' + encodeURIComponent(item.file)} draggable={false} className={isOwned ? '' : 'shop-skin-locked'} />}
                  {equipped ? <div className="shop-owned-badge shop-equipped-badge">EQUIPPED</div>
                    : isOwned ? <div className="shop-owned-badge">OWNED</div> : (
                      <div className="shop-lock-overlay">
                        <span className="shop-lock-badge" aria-label="Locked">🔒</span>
                      </div>
                    )}
                </div>
                <div className="shop-item-name" title={hidden ? '???' : item.name}>{hidden ? '???' : item.name}</div>
                {!isOwned && (
                  <div className="shop-cpu-progress" title={hidden ? 'Unlock this opponent in Singleplayer first' : 'Defeat ' + (item.middleHero || item.opponent) + ' ' + need + ' time' + (need === 1 ? '' : 's')}>
                    <div className="shop-cpu-progress-label">{hidden ? 'Unknown opponent' : 'vs. ' + (item.middleHero || item.opponent)}</div>
                    <div className="shop-cpu-progress-bar"><span style={{ width: Math.round(100 * item.wins / need) + '%' }} /></div>
                    <div className="shop-cpu-progress-count">{item.wins} / {need} {need === 1 ? 'win' : 'wins'}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </React.Fragment>
    );
  };

  // ── Gacha-Seiten (Skins / Avatare / Sleeves) ────────────────────────────
  // Diese drei Dinge kann man NICHT gezielt kaufen, nur ziehen (Pull): oben der Pull-Automat mit
  // „Möglichen Pulls“, darunter die eigene Sammlung (Besitz = Karte in Farbe, noch Fehlendes = gesperrt).
  const gachaDefs = {
    skin: {
      title: 'SKIN PULL', noun: 'Skin', plural: 'skins',
      items: (catalog.skins || []).map(s => ({ id: s.id, name: s.skinName, sub: s.heroName, heroName: s.heroName,
        src: '/cards/skins/' + encodeURIComponent(s.skinName) + '.png' })),
    },
    avatar: {
      title: 'AVATAR PULL', noun: 'Avatar', plural: 'avatars',
      items: (catalog.avatars || []).map(a => ({ id: a.id, name: a.name || '', src: '/data/shop/avatars/' + encodeURIComponent(a.file) })),
    },
    sleeve: {
      title: 'SLEEVE PULL', noun: 'Sleeve', plural: 'sleeves',
      items: (catalog.sleeves || []).map(s => ({ id: s.id, name: s.name || '', src: '/data/shop/sleeves/' + encodeURIComponent(s.file) })),
    },
  };
  const gachaCounts = (type) => {
    const items = gachaDefs[type].items;
    return { owned: items.filter(it => ownedSet[type].has(it.id)).length, total: items.length };
  };

  // Tempo-Schalter der Pull-Animationen: direkt am Pull-Knopf (Gacha-Seiten und Zufalls-Structure-Deck), gemeinsamer Zustand.
  const speedToggle = (
    <label className="shop-fast" title="Play the pull animations at 5x speed. During an animation: Space toggles, Esc skips.">
      <input type="checkbox" checked={fastPull} onChange={e => { setFastPull(e.target.checked); if (window.playSFX) window.playSFX('ui_click'); }} />
      <span className="shop-fast-box" aria-hidden="true" />
      <span className="shop-fast-text">ANIMATION SPEED x5</span>
    </label>
  );

  const renderGachaPage = (type) => {
    const def = gachaDefs[type];
    const items = def.items;
    if (items.length === 0) return <div className="shop-empty">No {def.plural} available yet</div>;
    const price = randomPrices[type];
    const missing = items.filter(it => !ownedSet[type].has(it.id));
    const ownedN = items.length - missing.length;
    const pct = Math.round(100 * ownedN / items.length);
    const dp = dupes[type] || {};
    // Pool = Katalog + schon besessene Extras (Start-/Gegner-Items, exklusive Skins); Extras sind nur als Kopie ziehbar
    const extraItems = (extras[type] || []).map(x => ({ id: x.id, name: x.name, sub: x.heroName, heroName: x.heroName, extra: true,
      src: x.src || ('/cards/skins/' + encodeURIComponent(x.id) + '.png') }));
    const eligible = [...items, ...extraItems].filter(it => (dp[it.id] || 0) < maxDupes);          // alles, was noch nicht auf dem Maximum-Rang ist
    const canPull = !buying && eligible.length > 0 && (user.sc || 0) >= price;
    const pull = (e) => (type === 'skin' ? buyRandomSkin(e) : buyRandom(type, e));
    const pullLabel = (
      <React.Fragment>🎲 PULL — <img src="/data/sc.png" className="shop-sc-icon" /> {price ?? '?'}</React.Fragment>
    );

    const heroQuery = skinFilter.trim().toLowerCase();
    const cpuList = type === 'sleeve' ? (cpuSleeves.sleeves || []) : type === 'avatar' ? (cpuAvatars.avatars || []) : null;
    const opponentsView = !!cpuList && collFilter === 'opponents';       // Reiter „OPPONENTS“: statt der Sammlung die Gegner-Items
    const filtered = items.filter(it => {
      if (type === 'skin' && heroQuery && !String(it.heroName).toLowerCase().includes(heroQuery)) return false;
      const own = ownedSet[type].has(it.id);
      return collFilter === 'owned' ? own : collFilter === 'missing' ? !own : true;       // 'opponents' (nur Avatare/Sleeves) zeigt eine eigene Liste, bei Skins gilt es wie ALL
    });
    const chips = [
      { id: 'all', label: 'ALL', n: items.length },
      { id: 'owned', label: 'OWNED', n: ownedN },
      { id: 'missing', label: 'MISSING', n: missing.length },
      ...(cpuList ? [{ id: 'opponents', label: 'OPPONENTS', n: cpuList.length }] : []),
    ];

    return (
      <div className="shop-gacha-page">
        <div className="shop-gacha-pinned">
        {/* Flache Pull-Leiste: Titel, Pull-Knopf, Tempo-Schalter und ein Hinweis in EINER Zeile — den Platz bekommt die Sammlung */}
        <div className="shop-gacha">
          <div className="shop-gacha-title">{def.title}</div>
          <button className="btn shop-random-btn shop-gacha-btn" disabled={!canPull} onClick={pull}>{pullLabel}</button>
          {speedToggle}
          <div className="shop-gacha-hint" title="Every pull is random. Pull one you own again and its frame ranks up!">
            {missing.length > 0
              ? missing.length + ' ' + (missing.length === 1 ? def.noun.toLowerCase() : def.plural) + ' still to discover · copies rank up frames'
              : eligible.length > 0 ? 'Collection complete — copies rank up frames!' : 'Everything is at maximum rank!'}
          </div>
        </div>

        <div className="shop-coll-head">
          <div className="shop-coll-head-in">
            <div className="shop-coll-title">YOUR COLLECTION</div>
            <div className="shop-coll-count">
              <span key={'n' + countBump} className={countBump ? 'shop-coll-count-bump' : ''}>{ownedN} / {items.length}</span>
              {countBump > 0 && <span key={'p' + countBump} className="shop-coll-plus" aria-hidden="true">+1!</span>}
            </div>
            <div className="shop-coll-bar" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={ownedN}>
              <span style={{ width: pct + '%' }} />
            </div>
            <div className="shop-coll-filters">
              {chips.map(c => (
                <button key={c.id} className={'shop-coll-chip' + (collFilter === c.id ? ' shop-coll-chip-active' : '')}
                  onClick={() => { setCollFilter(c.id); if (window.playSFX) window.playSFX('ui_click'); }}>
                  {c.label} <span className="shop-coll-chip-n">{c.n}</span>
                </button>
              ))}
              {type === 'skin' && (
                <input type="text" className="shop-coll-search" value={skinFilter} placeholder="Filter by Hero name…"
                  onChange={e => setSkinFilter(e.target.value)} aria-label="Filter by Hero name" spellCheck={false} autoComplete="off" />
              )}
            </div>
          </div>
        </div>
        </div>

        <div className="shop-coll-scroll">

        {opponentsView ? (type === 'sleeve' ? renderCpuSleeves() : renderCpuAvatars()) : filtered.length === 0 ? (
          <div className="shop-empty">
            {collFilter === 'owned'
              ? 'Nothing here yet — pull to start your ' + def.noun.toLowerCase() + ' collection!'
              : 'Nothing to show for this filter.'}
          </div>
        ) : (
          <ShopLazyGrid key={type} items={filtered} resetKey={type + '|' + collFilter + '|' + heroQuery}
            className={'shop-grid' + (type === 'skin' ? ' shop-grid-skins' : '')}
            renderItem={(it) => {
              const isOwned = ownedSet[type].has(it.id);
              const equipped = type !== 'skin' && isOwned && isEquipped(type, it.id);
              const showHero = type === 'skin' && skinShowHero.has(it.id);
              const imgSrc = showHero ? (cardImageUrl(it.heroName) || '/cardback.png') : it.src;
              const cls = 'shop-item'
                + (type === 'avatar' ? ' shop-avatar-item shop-sq-item' : '')
                + (type === 'skin' ? ' shop-skin-item' : '')
                + (isOwned ? ' shop-owned' : ' shop-unowned-skin shop-missing')
                + (isOwned && !showHero && (dp[it.id] || 0) > 0 ? ' shop-item-ranked' : '')   // Rang-Rahmen ersetzt den Zierrahmen der Kachel
                + (equipped ? ' shop-equipped' : '');
              return (
                <div key={it.id} className={cls}
                  onMouseEnter={type === 'skin' ? () => setHoverSkin({ skinName: it.name, heroName: it.heroName }) : undefined}
                  onMouseLeave={type === 'skin' ? () => setHoverSkin(null) : undefined}
                  onClick={type === 'skin' ? undefined : () => { if (isOwned && !equipped) equipItem(type, it.id); }}>
                  <span className="shop-item-zier" aria-hidden="true" />
                  <div className="shop-item-img-wrap">
                    {(() => {
                      // Rahmen nach Kopien (Duplikate): Skin-Karten über `?rahmen=N` (Karten-Shim), Avatare und Sleeves eingebacken
                      const d = isOwned && !showHero ? (dp[it.id] || 0) : 0;
                      return (d > 0 && type !== 'skin')
                        ? <FramedImg src={imgSrc} kind={type} dupes={d} draggable={false} loading="lazy" decoding="async" title={frameName(d)} />
                        : <img src={d > 0 ? imgSrc + '?rahmen=' + d : imgSrc} draggable={false} loading="lazy" decoding="async" title={d > 0 ? frameName(d) : undefined} className={isOwned || showHero ? '' : 'shop-skin-locked'} />;
                    })()}
                    {equipped ? <div className="shop-owned-badge shop-equipped-badge">EQUIPPED</div>
                      : isOwned ? <div className="shop-owned-badge">OWNED</div> : showHero ? null : (
                        <div className="shop-lock-overlay">
                          <span className="shop-lock-badge" aria-label="Locked">🔒</span>
                        </div>
                      )}
                  </div>
                  {it.name && type !== 'skin' && <div className="shop-item-name" title={it.name}>{it.name}</div>}
                  {/* Zwischen Skin- und Heldenbild umschalten, damit man sieht, zu welchem Helden ein Skin gehört
                      (Skin-Namen sind für die Kachel meist zu lang). */}
                  {type === 'skin' && (
                    <button className="btn shop-skin-toggle"
                      onClick={(e) => { e.stopPropagation(); toggleSkinHero(it.id); if (window.playSFX) window.playSFX('ui_click'); }}>
                      {showHero ? 'Show Skin' : 'Show Hero'}
                    </button>
                  )}
                </div>
              );
            }} />
        )}
        </div>
      </div>
    );
  };

  const renderStructureDecks = () => {
    const decks = structureCatalog?.decks || [];
    const price = structureCatalog?.price;              // nur Serverwerte (s. oben)
    const randomPrice = structureCatalog?.randomPrice;
    const unownedCount = decks.filter(d => !d.owned).length;
    const allOwned = decks.length > 0 && unownedCount === 0;
    return (
      <>
        {/* Random Structure Deck Button — matches the Skin / Avatar / Sleeve
            random-button layout so the shop feels consistent. */}
        <div className="shop-random-wrap">
          <button className="btn shop-random-btn" disabled={buying || allOwned || !((user.sc || 0) >= randomPrice)}
            onClick={buyRandomStructureDeck}>
            🎲 Random Structure Deck — <img src="/data/sc.png" className="shop-sc-icon" /> {randomPrice ?? '?'}
          </button>
          {speedToggle}
          <span className="shop-random-hint">{unownedCount > 0 ? unownedCount + ' left to collect' : 'All collected!'}</span>
        </div>
        <div className="shop-grid">
          {decks.map(d => {
            const coverUrl = (d.coverCard && window.cardImageUrl) ? (window.cardImageUrl(d.coverCard) || '/cardback.png') : '/cardback.png';
            const isCurrentDefault = !!d.isDefault;
            const canAfford = (user.sc || 0) >= price;
            // Golden border always; green overlay on top if it's the active
            // default deck; semi-transparent if still locked.
            // Owned & not-yet-default → gold frame (handled by .shop-owned).
            // Owned & currently default → green frame (inline below).
            // Not owned → default shop-item (dim) frame so it clearly reads
            // as unpurchased, mirroring avatar/sleeve/board tiles.
            const frameStyle = {
              cursor: 'default',
              position: 'relative',
            };
            // v1468: Gruen fuer das aktive Deck kommt aus der Klasse
            // `structure-deck-default` (style.css „SHOP-KACHELN:
            // ZIERRAHMEN") — ein Inline-Schatten ueberschrieb die Ringe.
            // shop-owned class adds the golden pulse + particle animations.
            // When the deck is the active default, the green border should
            // dominate, so we skip shop-owned and use a plain inline glow.
            const classes = 'shop-item structure-deck-item'
              + (d.owned && !isCurrentDefault ? ' shop-owned' : '')
              + (isCurrentDefault ? ' structure-deck-default' : '');
            return (
              <div key={d.structureId} className={classes}
                style={frameStyle}
                onMouseEnter={() => d.coverCard && setHoverDeckCard(d.coverCard)}
                onMouseLeave={() => setHoverDeckCard(null)}>
                <span className="shop-item-zier" aria-hidden="true" />
                <img src={coverUrl} alt={d.name} draggable={false}
                  style={{ width: '100%', height: 148, objectFit: 'cover', objectPosition: 'center top', borderRadius: 4, opacity: d.owned ? 1 : 0.5 }} />
                <div style={{ fontSize: 11, textAlign: 'center', padding: '6px 4px 2px', color: isCurrentDefault ? '#4ceb70' : (d.owned ? '#fad54a' : 'var(--text2)'), fontWeight: 600 }}>
                  {d.name}
                </div>
                {d.owned ? (
                  isCurrentDefault ? (
                    <div className="shop-price" style={{ borderColor: '#4ceb70', color: '#4ceb70' }}>DEFAULT</div>
                  ) : (
                    <button className="btn" onClick={(e) => { e.stopPropagation(); pickStructureAsDefault(d.id); }}
                      style={{ padding: '4px 10px', fontSize: 11, marginTop: 4, borderColor: '#fad54a', color: '#fad54a' }}>
                      SELECT
                    </button>
                  )
                ) : (
                  <button className="btn" disabled={buying || !canAfford}
                    onClick={(e) => buyStructureDeck(d.structureId, e)}
                    style={{ padding: '4px 10px', fontSize: 11, marginTop: 4, borderColor: '#fad54a', color: canAfford ? '#fad54a' : 'var(--text2)' }}>
                    🔒 {price ?? '?'} <CoinIcon size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {decks.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text2)', padding: 40, fontSize: 13 }}>
            No Structure Decks available yet.
          </div>
        )}
      </>
    );
  };

  const tabCount = (type) => { const c = gachaCounts(type); return c.owned + '/' + c.total; };
  const tabs = [
    { id: 'skins', label: '🎨 Skins', count: tabCount('skin') },
    { id: 'avatars', label: '👤 Avatars', count: tabCount('avatar') },
    { id: 'sleeves', label: '🃏 Sleeves', count: tabCount('sleeve') },
    { id: 'boosters', label: '📦 Boosterpacks', count: ((boosters && boosters.packs) || []).length },
    { id: 'wheel', label: 'Wheel', count: '' },
    { id: 'boards', label: '🎮 Boards', count: (catalog.boards || []).length },
    { id: 'structures', label: '📜 Structure Decks', count: (structureCatalog?.decks || []).length },
  ];

  return (
    <div className="screen-full shop-screen" style={{ background: 'linear-gradient(180deg, #08060c 0%, #12101f 40%, #08060c 100%)' }}>
      {/* Shopkeep — pinned to the top-left corner at the same vertical
          level as the "Random X" buttons inside each sub-tab. The sprite
          bobs via a slow CSS float animation (see .shop-antonia-float);
          the name label below stays stationary. Her displayed name gates
          on tutorial 5 completion: pre-reveal she's "Raccoon Shopkeep",
          post-reveal she's "Antonia" (same beat as the tutorial 5 scene
          where she introduces herself). Pointer-events disabled so she
          never intercepts clicks. */}
      <div className="shop-antonia" aria-hidden="true">
        <div className="shop-antonia-float">
          {bubble.visible && (
            <div className={'shop-antonia-bubble' + (bubble.chatter ? ' shop-antonia-bubble-chatter' : '')} key={bubble.key}>{bubble.text}</div>
          )}
          <img src="/Antonia.png" className="shop-antonia-img" alt="" draggable={false} />
        </div>
        <span className="shop-antonia-name">
          {tutorial5Cleared ? 'Antonia' : 'Raccoon Shopkeep'}
        </span>
      </div>
      {celebration && <PurchaseCelebration cx={celebration.cx} cy={celebration.cy} onDone={() => setCelebration(null)} />}
      {pendingPacks && window.BoosterOpening && (
        <window.BoosterOpening key={pendingPacks[0].id + ':' + pendingPacks.length} packs={pendingPacks} boosters={boosters} sc={user.sc || 0}
          onSc={(n) => setUser(u => ({ ...u, sc: n }))}
          onClaimed={(data, info) => {
            // „Add and rip one more!“ ohne genug SC: das Pack ist trotzdem eingelöst (Server), der Kontostand steht in der Antwort
            if (data && data.sc != null) setUser(u => ({ ...u, sc: data.sc }));
            setPendingPacks(null);
            // Am Glücksrad gewonnene Packs: das Rad ersetzt das Pack in den Gewinnen durch die Karten
            if (wheelClaimRef.current) { try { wheelClaimRef.current(data); } catch (e) { /* ohne */ } wheelClaimRef.current = null; }
            if (info && info.ripFailed) notify('Cards added to your collection! ' + info.ripFailed + '.', 'error');
            else notify('Cards added to your collection!', 'success');
          }}
          onRipMore={(data) => {
            // Alte Packs eingelöst + gleich viele neue gekauft: die Ansicht wechselt (key) sofort zu den neuen Packs und ihrer Öffnungsanimation
            if (data.sc != null) setUser(u => ({ ...u, sc: data.sc }));
            setPendingPacks(data.packs && data.packs.length ? data.packs : [data.pending]);
          }} />
      )}
      {randomReveal && <ShopPullReveal reveal={randomReveal} fast={fastPull} onToggleFast={() => setFastPull(v => !v)} onClose={() => { flushPull(); setRandomReveal(null); }} />}
      <div className="top-bar">
        <button className="btn" disabled={wheelLock} onClick={() => setScreen('menu')}>← BACK</button>
        <h2 className="orbit-font" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)' }}>SHOP</h2>
        <div style={{ flex: 1 }} />
        <div className="badge" style={{ background: 'rgba(250,213,74,.12)', color: '#fad54a', display: 'flex', alignItems: 'center', gap: 6, fontSize: 18, padding: '6px 14px' }}>
          <img src="/data/sc.png" style={{ width: 22, height: 22, imageRendering: 'pixelated' }} /> {user.sc || 0}
        </div>
        <VolumeControl />
      </div>
      <div className="shop-tabs">
        {tabs.map(t => (
          <button key={t.id} className={'shop-tab' + (tab === t.id ? ' shop-tab-active' : '') + (wheelLock && tab !== t.id ? ' shop-tab-off' : '')} disabled={wheelLock && tab !== t.id} onClick={() => { if (!wheelLock) setTab(t.id); }}>
            {t.label} <span className="shop-tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      <div className={'shop-content animate-in' + ((tab === 'skins' || tab === 'avatars' || tab === 'sleeves') ? ' shop-content-gacha' : '') + (tab === 'wheel' ? ' shop-content-wheel' : '')}>
        {tab === 'skins' && renderGachaPage('skin')}
        {tab === 'avatars' && renderGachaPage('avatar')}
        {tab === 'sleeves' && renderGachaPage('sleeve')}
        {tab === 'boosters' && window.BoosterShop && <window.BoosterShop boosters={boosters} sc={user.sc || 0} busy={buying || !!pendingPacks} onBuy={buyBooster}
          onSc={(n) => setUser(u => ({ ...u, sc: n }))} notify={notify} />}
        {tab === 'wheel' && window.WheelShop && <window.WheelShop sc={user.sc || 0} onSc={(n) => setUser(u => ({ ...u, sc: n }))} notify={notify} onPacks={(list, cb) => { wheelClaimRef.current = cb || null; setPendingPacks(list); }} onLock={setWheelLock} />}
        {tab === 'boards' && renderItemGrid(catalog.boards || [], 'board', '/data/shop/boards/')}
        {tab === 'structures' && renderStructureDecks()}
      </div>
      {/* Shared hover-preview tooltip for shop items that have an associated
          card (structure deck covers, skins). Uses the same
          `.tooltip.card-tooltip` chrome + dimensions as the in-game / deck
          builder hover preview. Skin previews force the skin asset while
          still listing the underlying hero's stats/effect. */}
      {(() => {
        if (!CardTooltipContent) return null;
        let card = null, imageUrl = null;
        if (hoverSkin && CARDS_BY_NAME?.[hoverSkin.heroName]) {
          // Override displayName so the big title shows the skin name
          // rather than the hero's canonical name.
          card = { ...CARDS_BY_NAME[hoverSkin.heroName], displayName: hoverSkin.skinName };
          imageUrl = '/cards/skins/' + encodeURIComponent(hoverSkin.skinName) + '.png';
        } else if (hoverDeckCard && CARDS_BY_NAME?.[hoverDeckCard]) {
          card = CARDS_BY_NAME[hoverDeckCard];
        }
        if (!card) return null;
        return (
          <div className="tooltip card-tooltip" style={{
            right: 0, top: 41, width: 400,
            height: 'calc(100vh - 41px)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            zIndex: 80000,
          }}>
            <CardTooltipContent card={card} imageUrl={imageUrl} />
          </div>
        );
      })()}
    </div>
  );
}


// ═══════════════════════════════════════════
//  DECK BUILDER
// ═══════════════════════════════════════════
//  RULES SCREEN
// ═══════════════════════════════════════════

const RULES_SECTIONS = [
  { id: 'overview',      label: 'How to Play' },
  { id: 'heroes',        label: 'Heroes' },
  { id: 'abilities',     label: 'Abilities' },
  { id: 'attacks-spells', label: 'Attacks, Spells & Creatures' },
  { id: 'spell-schools', label: 'Spell Schools' },
  { id: 'artifacts',     label: 'Artifacts' },
  { id: 'potions',       label: 'Potions' },
  { id: 'ascended',      label: 'Ascended Heroes' },
  { id: 'actions',       label: 'Actions' },
  { id: 'board',         label: 'The Game Board' },
  { id: 'first-turn',    label: 'First Turn Restrictions' },
  { id: 'turn',          label: 'Course of a Turn' },
  { id: 'status',        label: 'Status Effects' },
  { id: 'deckbuilding',  label: 'Deck Construction' },
];

function RulesScreen({ onBack }) {
  const { setScreen } = useContext(AppContext);
  // Guests can't switch screens (the app pins them to the VS-CPU screen), so
  // callers can pass onBack to dismiss an in-place Rules overlay instead.
  const goBack = onBack || (() => setScreen('menu'));
  const contentRef = useRef(null);
  const [activeSection, setActiveSection] = useState('overview');

  const scrollTo = (id) => {
    const el = document.getElementById('rules-' + id);
    if (el && contentRef.current) {
      contentRef.current.scrollTo({ top: el.offsetTop - contentRef.current.offsetTop - 16, behavior: 'smooth' });
    }
  };

  // Track active section on scroll
  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;
    const onScroll = () => {
      const scrollTop = container.scrollTop + container.offsetTop + 40;
      let current = RULES_SECTIONS[0].id;
      for (const s of RULES_SECTIONS) {
        const el = document.getElementById('rules-' + s.id);
        if (el && el.offsetTop <= scrollTop) current = s.id;
      }
      setActiveSection(current);
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, []);

  // Escape → back to menu
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); goBack(); }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, []);

  const Img = ({ src, alt, className, style }) => (
    <img src={'/rules/' + src} alt={alt || ''} className={'rules-img ' + (className || '')} style={style} draggable={false} />
  );

  const SectionTitle = ({ id, children }) => (
    <h2 id={'rules-' + id} className="rules-section-title orbit-font">{children}</h2>
  );

  const SubTitle = ({ children }) => (
    <h3 className="rules-sub-title orbit-font">{children}</h3>
  );

  const IconRow = ({ icons }) => (
    <div className="rules-icon-row">
      {icons.map(ic => (
        <div key={ic.src} className="rules-icon-item">
          <img src={'/rules/' + ic.src} alt={ic.label} className="rules-icon-img" draggable={false} />
          <span className="rules-icon-label">{ic.label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="screen-full" style={{ background: 'linear-gradient(180deg, #08060c 0%, #12101f 40%, #08060c 100%)' }}>
      <div className="top-bar">
        <button className="btn" onClick={goBack}>← BACK</button>
        <h2 className="orbit-font" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)' }}>RULES</h2>
        <div style={{ flex: 1 }} />
        <VolumeControl />
      </div>

      <div className="rules-layout animate-in">
        {/* ═══ SIDEBAR NAV ═══ */}
        <nav className="rules-sidebar">
          {RULES_SECTIONS.map(s => (
            <button
              key={s.id}
              className={'rules-nav-item' + (activeSection === s.id ? ' active' : '')}
              onClick={() => scrollTo(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* ═══ CONTENT ═══ */}
        <div className="rules-content" ref={contentRef}>

          {/* ── HOW TO PLAY ── */}
          <SectionTitle id="overview">How to Play</SectionTitle>
          <div className="rules-card-row">
            <Img src="monia.png" alt="Monia" className="rules-card-img rules-card-img-sm" />
            <div className="rules-text-block" style={{ flex: 1 }}>
              <p>In Pixel Parties, players assemble <strong>Parties of three Heroes</strong> each and try to make them the greatest Heroes in the world — by beating up the opponent's Party and asserting dominance!</p>
              <p><strong>Whoever defeats all enemy Heroes first wins!</strong></p>
              <p>You'll build up your Heroes over the course of the game by giving them Abilities, hurl Attacks and Spells to take out enemy Heroes one by one, and summon Creatures to do the dirty work. You'll also get to utilize a variety of helpful Artifacts and volatile Potions to support your strategy and be the last Party standing.</p>
              <p className="rules-flavor" style={{ color: 'var(--accent)' }}>Do you have what it takes to form the strongest Party ever?!</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── HEROES ── */}
          <SectionTitle id="heroes"><span style={{ color: '#a040ff' }}>Heroes</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="hero.png" alt="Hero card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Heroes are the backbone of your strategy! You start the game with three different ones and have to defeat all enemy Heroes to win.</p>
              <p>Your deck may contain Hero cards, but you can never play new Heroes from your hand to bolster your party!</p>
              <p>Each Hero brings a unique effect, two Starting Abilities, and its own stats to the table, so there's a lot to consider when choosing your perfect Party!</p>
              <h3 className="rules-sub-title orbit-font" style={{ color: '#4580f6' }}>Starting Abilities</h3>
              <p>The two Ability cards specified here are attached to that Hero before the start of the game. They do not come from or count as part of your main deck.</p>
              <h3 className="rules-sub-title orbit-font" style={{ color: '#fc1c5f' }}>HP</h3>
              <p>If a Hero's HP drops to 0, it is defeated and grayed out on the board. Its Abilities stay attached to it, and there are ways to revive it, so it is not removed from the board.</p>
              <h3 className="rules-sub-title orbit-font" style={{ color: '#b9b9b9' }}>Attack</h3>
              <p>A Hero's Attack stat is used to determine the damage it deals with Attack cards. Heroes do <strong>NOT</strong> have the inherent ability to attack targets — an Attack card is always necessary!</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── ABILITIES ── */}
          <SectionTitle id="abilities"><span style={{ color: '#4580f6' }}>Abilities</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="ability.png" alt="Ability card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Abilities are attached to Heroes to empower them. They can grant Heroes new actions, provide passive bonuses, or give you powerful effects to activate once per turn.</p>
              <p>Each Hero has <strong>three Ability Zones</strong> and can thus have up to three different Abilities attached to it. Additionally, copies of the same Ability on the same Hero are stacked on top of each other in the same Ability Zone, leveling that Ability up. All in all, a Hero can have up to <strong>9 Ability cards</strong> attached to it!</p>
              <p>A player can only attach <strong>one Ability to each of their Heroes every turn</strong>, and Abilities can be used the turn they are attached.</p>
              <p>When a Hero is defeated, its Abilities stay attached to it. They remain on the board, but are <strong>negated</strong> and cannot be activated in any way until that Hero is revived.</p>
              <h3 className="rules-sub-title orbit-font" style={{ color: '#4580f6' }}>Effects per Level</h3>
              <p>What effect an Ability provides depends on its level, meaning the number of copies attached to that Hero. At one copy (level 1), the top effect applies. At two copies (level 2), it's the middle effect, and at three copies (level 3), it's the bottom.</p>
              <p>If an Ability has a once per turn effect that you can choose to activate during your turn, you can only activate that effect <strong>once during that turn</strong>, even if multiple Heroes have it!</p>
              <p className="rules-callout">You can not choose to use an Ability at a lower level than it has!</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── ATTACKS & SPELLS ── */}
          <SectionTitle id="attacks-spells"><span style={{ color: '#fc1c5f' }}>Attacks, Spells and Creatures</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="spell.png" alt="Spell card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Attacks, Spells and Creatures are the main way you will advance the board state. Dealing damage, applying negative status effects, summoning Creatures, but also healing HP, removing status effects or drawing cards — anything can be done by the right Attacks, Spells and Creatures!</p>
              <p>You can only play an Attack, Spell or Creature as long as you control a Hero that is able to perform it. Attacks, Spells and Creatures have a <strong>Level</strong> and an <strong>Ability</strong> associated with them. This is called its Spell School.</p>
              <p>For a Hero to be able to use an Attack/Spell/Creature, it must have the associated Ability at the card's Level or higher.</p>
              <p>When played, an Attack, Spell or Creature's effect is resolved immediately, unless stated otherwise.</p>
            </div>
          </div>

          <h3 className="rules-sub-title orbit-font" style={{ color: '#fc1c5f' }}>Sub-Types</h3>
          <p style={{ marginBottom: 12, fontSize: 17, lineHeight: 1.7 }}>There are 5 total Sub-Types of Attacks, Spells and Creatures. If a card has no icon at the bottom left, it is a "Normal" type — resolved when played and sent to the discard pile.</p>

          <div className="rules-subtype-grid">
            <div className="rules-subtype-entry">
              <div className="rules-school-header" style={{ color: '#fc1c5f' }}><img src="/rules/icon-attach.png" className="rules-school-icon" /> <span>Attachments</span></div>
              <p>Attachments are not sent to the discard pile after use, instead getting attached to a target. Unless stated otherwise, an Attachment can be attached to any Hero, but some specify they can only go to one of your Heroes, an opponent's Hero, or just the user itself. When a Hero is defeated, any Attachments on it are sent to the discard pile.</p>
            </div>
            <div className="rules-subtype-entry">
              <div className="rules-school-header" style={{ color: '#fc1c5f' }}><img src="/rules/icon-instant.png" className="rules-school-icon" /> <span>Reactions</span></div>
              <p>Like Normal cards, Reactions go to the discard pile after resolving. The difference is that they can only be used in reaction to specific triggers. Reactions will always specify when they can be used — they are the <strong>only sub-type that can be played from your hand during an opponent's turn</strong>.</p>
            </div>
            <div className="rules-subtype-entry">
              <div className="rules-school-header" style={{ color: '#fc1c5f' }}><img src="/rules/icon-trap.png" className="rules-school-icon" /> <span>Surprises</span></div>
              <p>Surprises are prepared face-down on your side of the board during your turn and then activated once a specific condition is met by flipping them face-up.</p>
              <p>To prepare a Surprise, place it face-down into a Hero's Surprise Zone during your turn. Once prepared, you can activate it at any time — during either player's turn — as long as its condition is met and the preparing Hero is able to activate it.</p>
              <p>To activate a Surprise, the preparing Hero must have the Abilities necessary to activate it and cannot be defeated or otherwise unable to perform an Action (for example by being Stunned). On the other hand, you <strong>can</strong> prepare Surprises with a Hero, even if it does not have the Abilities necessary to activate them.</p>
              <p>After activation, a Surprise resolves and is then sent to the discard pile.</p>
            </div>
            <div className="rules-subtype-entry">
              <div className="rules-school-header" style={{ color: '#fc1c5f' }}><img src="/rules/icon-area.png" className="rules-school-icon" /> <span>Areas</span></div>
              <p>Areas provide global effects that either affect both players or that both players can activate. Each player has one Zone for an Area. The Area Zone is not directly associated with a Hero — you may play an Area with any of your Heroes (but you still need at least one Hero able to use it).</p>
              <p>Areas remain in play until they are removed by an effect. You cannot play an Area while you already control an Area.</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── SPELL SCHOOLS ── */}
          <SectionTitle id="spell-schools">Types of Attacks/Spells</SectionTitle>

          <div className="rules-schools-grid">
            <div className="rules-school-entry">
              <div className="rules-school-header" style={{ color: '#b9b9b9' }}><img src="/rules/icon-sword.png" className="rules-school-icon" /> <span>Attacks (Fighting)</span></div>
              <p>Attacks are the only type that isn't a Spell School. They specialize in dealing scaling damage, being the only card type that uses a Hero's Attack stat to determine its damage. As such, Attack-based strategies will excel in picking off individual targets.</p>
              <p>Attacks can also have a wide variety of secondary utility effects. The distinction between Attacks, Spells and Creatures is important, because many effects interact with specifically one or the other.</p>
            </div>
            <div className="rules-school-entry">
              <div className="rules-school-header" style={{ color: '#fc1c5f' }}><img src="/rules/icon-destruction.png" className="rules-school-icon" /> <span>Destruction Spells</span></div>
              <p>Destruction Spells deal a ton of damage. They often have downsides, such as dealing recoil damage to your own Heroes, giving your opponent ways to counteract the damage, or having conditions a target must fulfill before it takes damage. Where Attacks excel at quickly taking out individual targets, Destruction Spells have by far the best <strong>spread damage</strong> options in the game.</p>
            </div>
            <div className="rules-school-entry">
              <div className="rules-school-header" style={{ color: '#a040ff' }}><img src="/rules/icon-decay.png" className="rules-school-icon" /> <span>Decay Spells</span></div>
              <p>Decay Spells make life harder for your opponent. Denying resources, applying debuffs, or inflicting status effects. Decks revolving around them will often rely on Poison and Burn to slowly melt away the opponent's HP over time. Decay Magic also has the best <strong>negation Spells</strong> in the game. It's a slower, more control-focused playstyle.</p>
            </div>
            <div className="rules-school-entry">
              <div className="rules-school-header" style={{ color: '#ffe23d' }}><img src="/rules/icon-support.png" className="rules-school-icon" /> <span>Support Spells</span></div>
              <p>Support Spells excel in healing and buffing your own Heroes. They keep your Heroes alive, make them stronger, generate resources, and may hinder your opponent. Support Spells are particularly good at doing a lot of things in one turn, facilitating a more <strong>combo-oriented</strong> playstyle.</p>
            </div>
            <div className="rules-school-entry">
              <div className="rules-school-header" style={{ color: '#4580f6' }}><img src="/rules/icon-arts.png" className="rules-school-icon" /> <span>Magic Arts Spells</span></div>
              <p>Magic Arts Spells focus on "changing the rules." Applying buffs or debuffs that affect players themselves, searching cards from the deck, generating resources, extending turns, and situational negation. Unlike other Spell Schools, Magic Arts is not meant to be played by itself — it's an <strong>auxiliary</strong> Spell School.</p>
            </div>
            <div className="rules-school-entry rules-school-entry-wide">
              <div className="rules-school-header" style={{ color: '#3ddc57' }}><img src="/rules/icon-summoning.png" className="rules-school-icon" /> <span>Summoning Spells and Creatures</span></div>
              <div className="rules-card-row" style={{ marginTop: 10 }}>
                <Img src="creature.png" alt="Creature card example" className="rules-card-img rules-card-img-sm" />
                <div>
                  <p>Summoning Spells are all about bringing out, using, and protecting Creatures, a separate card type aside from Attacks and Spells.</p>
                  <p>Creatures, once summoned, go into a Support Zone of the Hero that summoned them and remain there until they are defeated. A Creature is defeated when its HP is reduced to 0. Even if a Hero is defeated, its Creatures survive by themselves! Creatures also don't care if their corresponding Hero is Frozen, Stunned or otherwise incapacitated.</p>
                  <p>Creatures have effects that can either be active or passive. Passive effects are always in effect. Active effects can be triggered manually on your turn. They usually start with "Once per turn" (or "Up to X times per turn").</p>
                  <p className="rules-callout">A Creature cannot activate its active effect the turn it's summoned.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── ARTIFACTS ── */}
          <SectionTitle id="artifacts"><span style={{ color: '#fad54a' }}>Artifacts</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="artifact.png" alt="Artifact card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Artifacts, unlike Abilities or Attacks/Spells/Creatures, do not necessarily revolve around a Hero and don't need a Hero to be played. These are your general utility cards that extend your options each turn, but can also be very specific and require certain strategies to be used.</p>
              <p>They can have the same sub-types as Attacks, Spells and Creatures (except that Attachment Artifacts are called <strong>Equipments</strong> and you equip Artifacts rather than attach them), and they have a <strong>Cost</strong>.</p>
              <p>At the start of each turn, the turn player generates <strong>Gold</strong>. This Gold is used to pay for the use of Artifacts, meaning you can't play an infinite amount of them.</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── POTIONS ── */}
          <SectionTitle id="potions"><span style={{ color: '#886c44' }}>Potions</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="potion.png" alt="Potion card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Potions function a lot like Artifacts, except that they have <strong>no Gold Cost</strong>. You just play them from your hand to get their effect!</p>
              <p>However, they have two key differences. First, they are <strong>deleted</strong> (removed from the game) after resolving instead of going to the discard pile. Thus, they can never be reused.</p>
              <p>Second, they start the game in a separate deck, the dedicated <strong>Potion Deck</strong>, and you can only draw them through card effects. This makes them a lot harder to access than other cards, but they are also on average a lot more powerful!</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── ASCENDED HEROES ── */}
          <SectionTitle id="ascended"><span style={{ color: '#a040ff' }}>Ascended Heroes</span></SectionTitle>
          <div className="rules-card-row">
            <Img src="ascended.png" alt="Ascended Hero card example" className="rules-card-img" />
            <div className="rules-text-block">
              <p>Ascended Heroes are special, more powerful versions of Heroes. You play them in your deck and place them on top of a Hero to Ascend it once a certain condition has been fulfilled.</p>
              <p className="rules-callout">Ascending a Hero immediately ends your turn!</p>
              <p>When a Hero Ascends, it gains new stats, but keeps any damage it already had as well as status effects and any other effects that affected it.</p>
              <h3 className="rules-sub-title orbit-font" style={{ color: '#a040ff' }}>Ascension Bonus</h3>
              <p>When a Hero Ascends, its Ascension Bonus is applied. If the bonus specifies Abilities, you may attach them from your hand, deck, or discard pile to the Ascended Hero immediately. If it lists more than one Ability, choose one of them ("or", not "and"). You may choose to attach fewer copies than specified. Other Ascension Bonuses apply a different effect instead.</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── ACTIONS ── */}
          <SectionTitle id="actions"><span style={{ color: '#fc1c5f' }}>Actions</span></SectionTitle>
          <div className="rules-text-block">
            <p>Besides Gold, which you passively generate every turn and spend on Artifacts, <strong>Actions</strong> are the other important resource in Pixel Parties. You get a <strong>single Action</strong> every turn, and Attacks, Spells and Creatures cost an Action to use.</p>
            <p style={{ color: '#fc1c5f', fontWeight: 700, fontStyle: 'italic' }}>Wait, so you can only use a single Attack/Spell/Creature per turn to advance the game?</p>
            <p>Not exactly. <strong>Reactions</strong> and <strong>Surprises</strong> do not cost Actions to use. Additionally, there are Attacks, Spells and Creatures that can count as <strong>additional Actions</strong>, either inherently or if you fulfill specific conditions. Additional Actions do not consume your Action per turn.</p>
            <p>On the other hand, there are also effects on Abilities, Artifacts, and other cards that can cost an Action to activate. If you choose to spend your Action on such an effect, that means you cannot use an Attack/Spell/Creature that turn, unless it's an additional Action, a Reaction, or a Surprise.</p>
            <p>When a Creature is "placed" into a Support Zone, that always means that it is summoned without costing an Action and without requiring a Hero to actually be able to summon it.</p>
          </div>

          <div className="rules-divider" />

          {/* ── THE GAME BOARD ── */}
          <SectionTitle id="board">The Game Board</SectionTitle>
          <div className="rules-text-block">
            <p>Pixel Parties has a very rigid game board. Both players have 3 Heroes, which each have 3 Zones for Abilities (Ability Zones) and 3 Zones for Equipments, Attachments and Creatures (Support Zones). A Hero can only summon Creatures into its own Support Zones, so the amount of Creatures a Hero can control at a time is limited to 3!</p>
          </div>
          <Img src="board.png" alt="The game board" className="rules-board-img" />
          <div className="rules-board-legend">
            <div className="rules-legend-item"><span className="rules-legend-num">1</span> <strong>Hero Zones.</strong> Each player has 3 and starts with a Hero in each. Defeated Heroes remain on the board grayed-out and can be revived later.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">2</span> <strong>Ability Zones.</strong> Each Hero has 3 — so Heroes can have up to 3 different Abilities, each levelable up to 3.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">3</span> <strong>Support Zones.</strong> Equipment/Attachment cards and Creatures go here. If all Support Zones of a Hero are full, no more Equipments, Attachments, or Creatures can be added to that Hero.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">4</span> <strong>Surprise Zones.</strong> Each Hero has only 1 — it can only have 1 Surprise prepared at a time. Surprises cannot be moved between Heroes once placed. You must either activate it or remove it with an effect to free the Zone.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">5</span> <strong>Deck Zone.</strong> Your deck goes here.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">6</span> <strong>Potion Deck Zone.</strong> Your Potion Deck goes here (if you have one).</div>
            <div className="rules-legend-item"><span className="rules-legend-num">7</span> <strong>Discard Pile.</strong> Your discard pile.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">8</span> <strong>Delete Zone.</strong> The zone for your deleted (expelled/removed) cards.</div>
            <div className="rules-legend-item"><span className="rules-legend-num">9</span> <strong>Area Zones.</strong> Zones for your and your opponent's Areas. Each player can only use 1 of those 2 zones.</div>
          </div>

          <div className="rules-divider" />

          {/* ── FIRST TURN RESTRICTIONS ── */}
          <SectionTitle id="first-turn">First Turn Restrictions</SectionTitle>
          <div className="rules-text-block">
            <p>Player 1 has several restrictions on their first turn. They cannot:</p>
            <div className="rules-restriction-list">
              <div className="rules-restriction-item">Deal damage to enemy targets</div>
              <div className="rules-restriction-item">Inflict status effects to enemy targets</div>
              <div className="rules-restriction-item">Activate effects that would defeat enemy targets</div>
              <div className="rules-restriction-item">Take control of enemy targets</div>
              <div className="rules-restriction-item">Force their opponent to discard, delete, or shuffle away cards from their hand</div>
              <div className="rules-restriction-item">Look at their opponent's hand</div>
              <div className="rules-restriction-item">Send cards from the opponent's deck to the discard pile or delete them</div>
              <div className="rules-restriction-item">Equip or attach cards to an opponent's Hero</div>
              <div className="rules-restriction-item">Give your opponent cards to their hand, deck or any other area</div>
              <div className="rules-restriction-item">Choose any target your opponent controls with any card or effect</div>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── COURSE OF A TURN ── */}
          <SectionTitle id="turn">The Course of a Turn</SectionTitle>
          <div className="rules-text-block">
            <p>A player's turn is divided into the following Phases:</p>
          </div>

          <div className="rules-phases">
            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">1</span>
                <span className="rules-phase-name orbit-font">Start Phase</span>
              </div>
              <p>The turn begins. Effects that last "until the beginning of the turn" end and effects that trigger "at the beginning of the turn" activate.</p>
            </div>

            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">2</span>
                <span className="rules-phase-name orbit-font">Resource Phase</span>
              </div>
              <p>The turn player draws <strong>1 card</strong> and gains <strong>4 Gold</strong>. Some effects will increase this Gold gain.</p>
            </div>

            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">3</span>
                <span className="rules-phase-name orbit-font">Main Phase 1</span>
              </div>
              <p>The main part of the turn. The turn player may, in any order:</p>
              <div className="rules-restriction-list">
                <div className="rules-restriction-item rules-phase-action">Attach up to 1 Ability from their hand to each of their Heroes.</div>
                <div className="rules-restriction-item rules-phase-action">Play any number of Artifacts from their hand, as long as they can pay their Costs.</div>
                <div className="rules-restriction-item rules-phase-action">Play any number of Potions from their hand.</div>
                <div className="rules-restriction-item rules-phase-action">Activate the active effects of any number of cards they control (Heroes, Abilities, Creatures, Equipments, Attachments, Areas).</div>
                <div className="rules-restriction-item rules-phase-action">Play Attacks/Spells/Creatures that "count as an additional Action", including Reactions that are not limited to react to specific actions.</div>
                <div className="rules-restriction-item rules-phase-action">Set as many Surprises as they have free Zones to do so.</div>
              </div>
            </div>

            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">4</span>
                <span className="rules-phase-name orbit-font">Action Phase</span>
              </div>
              <p>The turn player may perform a <strong>single Action</strong>. This is usually done by playing an Attack, Spell, or Creature, but there are also effects that require an Action as a cost. After performing a single Action, the Action Phase immediately ends.</p>
            </div>

            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">5</span>
                <span className="rules-phase-name orbit-font">Main Phase 2</span>
              </div>
              <p>You may do the same things as in Main Phase 1. If you already attached an Ability to a Hero during Main Phase 1, you cannot attach another one to the same Hero during Main Phase 2.</p>
              <p className="rules-callout" style={{ marginTop: 8 }}>You can only enter Main Phase 2 by performing an Action.</p>
            </div>

            <div className="rules-phase">
              <div className="rules-phase-header">
                <span className="rules-phase-num">6</span>
                <span className="rules-phase-name orbit-font">End Phase</span>
              </div>
              <p>The turn ends. Effects that last "until the end of the turn" end and effects that trigger "at the end of the turn" trigger.</p>
              <p>At the very end of the End Phase, if the turn player has more than <strong>7 cards</strong> in their hand, they must discard cards from their hand until they have 7 cards left.</p>
            </div>
          </div>

          <div className="rules-divider" />

          {/* ── STATUS EFFECTS ── */}
          <SectionTitle id="status">Status Effects</SectionTitle>
          <div className="rules-text-block">
            <p>A target can be affected by any number of status effects at a time. Some cards inflict unique special conditions that "count as status effects", while others inflict the following "standard" status effects:</p>
          </div>

          <div className="rules-status-grid">
            <div className="rules-status-entry rules-status-stunned">
              <div className="rules-status-name">Stunned</div>
              <p>The target cannot perform Actions. Its effects and Abilities (if it is a Hero) are negated.</p>
            </div>
            <div className="rules-status-entry rules-status-frozen">
              <div className="rules-status-name">Frozen</div>
              <p>The target cannot perform Actions. Its effects and Abilities (if it is a Hero) are negated. Additionally, it cannot be equipped with Artifacts.</p>
            </div>
            <div className="rules-status-entry rules-status-blinded">
              <div className="rules-status-name">Blinded</div>
              <p>Cannot choose a target the opponent controls with Attacks, Spells or effects.</p>
            </div>
            <div className="rules-status-entry rules-status-poisoned">
              <div className="rules-status-name">Poisoned</div>
              <p>The target takes 30 damage during each of its owner's Start Phases. Poisoning effects usually revolve around stacking multiple instances, increasing its damage.</p>
            </div>
            <div className="rules-status-entry rules-status-burned">
              <div className="rules-status-name">Burned</div>
              <p>The target takes 60 damage during each of its owner's Start Phases.</p>
            </div>
            <div className="rules-status-entry rules-status-bleeding">
              <div className="rules-status-name">Bleeding</div>
              <p>The target takes 50 damage whenever it performs an Action, activates its active effect or activates the active effect of one of its Abilities.</p>
            </div>
          </div>

          <div className="rules-callout" style={{ marginTop: 16 }}>
            After recovering from a Freeze, Stun, Blind or any other status effect that includes negating a target's effect or preventing it from performing Actions, that target becomes completely <strong>immune</strong> to the opponent's incapacitating effects for 1 turn (until the beginning of its owner's next turn)!
          </div>

          <div className="rules-divider" />

          {/* ── DECK CONSTRUCTION ── */}
          <SectionTitle id="deckbuilding">Deck Construction</SectionTitle>
          <div className="rules-text-block">
            <p>Decks consist of <strong>60 cards</strong>, not including your 3 Heroes and their Starting Abilities, so you bring <strong>69 cards total</strong>.</p>
            <p>If you play a Potion Deck, that has to contain <strong>5–15 cards</strong>.</p>
            <p>Your Hero lineup has to consist of 3 <strong>DIFFERENT</strong> Heroes. Alternate versions of a Hero with the same name (such as "Cool Rescuer Monia" and "Cool Birthday Girl Monia") still count as the same Hero for this!</p>

            <div className="rules-deck-limits">
              <div className="rules-deck-limit">
                <div className="rules-deck-limit-label">Main Deck</div>
                <div className="rules-deck-limit-desc">Any number of copies of Abilities. Up to <strong>4 copies</strong> of Heroes, Artifacts, Attacks, Spells and Ascended Heroes.</div>
              </div>
              <div className="rules-deck-limit">
                <div className="rules-deck-limit-label">Potion Deck</div>
                <div className="rules-deck-limit-desc">Up to <strong>2 copies</strong> of each Potion.</div>
              </div>
            </div>
          </div>

          <div style={{ height: 60 }} />
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
//  SINGLEPLAYER — opponent gallery + active battle
// ═══════════════════════════════════════════

// Renders a hero's card cropped to just the artwork region. Every hero
// card shares a fixed frame layout — art occupies (78, 175)..(672, 573)
// in native-pixel coordinates, a 594x398 block. We scale the raw image
// with CSS transform so a tile can be sized arbitrarily without
// distorting the aspect ratio. Image source routes through cardImageUrl
// so we get the hero's default card file (/cards/<filename>) rather than
// a non-existent /cards/skins/<name>.png.
// ═══════════════════════════════════════════════════════════════
//  ★ v1404 (Al 25.9.): KACHELN DER CPU-AUSWAHL — ein Baustein
//  Rahmen mit Doppelkante, Eckwinkeln, Bildrahmen mit Vignette und
//  gelegentlichem Glanzband; Farbe per `--kachel-farbe`. Die Zufalls-
//  Kachel nutzt denselben Baustein mit Goldton und einem Bild, das wie
//  ein Spielautomat durch die freigeschalteten Gegner laeuft.
// ═══════════════════════════════════════════════════════════════
function VsCpuKachel({ farbe, zufall, disabled, onClick, bild, name, fuss, klasse, zusatz, stempel }) {
  const [hover, setHover] = useState(false);
  // Jede Kachel glaenzt zu ihrer eigenen Zeit, nicht alle im Gleichschritt.
  const verzug = useMemo(() => (0.4 + Math.random() * 5).toFixed(2) + 's', []);
  return (
    <button className={'vscpu-kachel' + (zufall ? ' vscpu-kachel--zufall' : '') + (klasse ? ' ' + klasse : '')}
      disabled={disabled} onClick={onClick}
      style={{ '--kachel-farbe': farbe }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {zusatz}
      {/* ★ KLICK-BUG (Random Opponent): Innen wird staendig umgebaut — das Zufalls-Portraet (`key={idx}`) alle 120 ms beim Hover, der Wuerfel (`key={wurf.n}`)
          alle 400 ms. Ein Klick besteht aus Maus-runter und Maus-hoch; ist das Element unter dem Zeiger dazwischen ersetzt worden, kommt am Button kein
          `click` an (mitunter zig Versuche noetig). Darum faengt der Button selbst alle Mausereignisse: der Inhalt ist rein Anzeige (`pointer-events: none`,
          wird vererbt). Hover (`onMouseEnter/Leave`) bleibt am Button. */}
      <div className="vscpu-bild" style={{ '--glanz-verzug': verzug, pointerEvents: 'none' }}>
        {bild(hover && !disabled)}
        <span className="vscpu-bild-vignette" aria-hidden="true" />
        <GlanzBand klasse="vscpu-glanz" />
        {stempel && <span className="vscpu-stempel">{stempel}</span>}
      </div>
      <div className="vscpu-name-band" style={{ pointerEvents: 'none' }}>
        <div className="vscpu-name orbit-font">{name}</div>
      </div>
      <div className="vscpu-fuss" style={{ pointerEvents: 'none' }}>{fuss}</div>
    </button>
  );
}

// ★ v1408 (Al 25.9.): ein Würfel, der beim Hover immer wieder geworfen wird: er hüpft hoch, zeigt im Flug rasch wechselnde Augenzahlen und
// landet auf einer zufälligen Zahl, liegt kurz still und wird erneut geworfen. Ohne Hover ruht er auf seiner letzten Zahl.
// ★ W86u2 (Pixelart): FLACHER Pixelwürfel statt 3D-Quader (rotateX/rotateY, Perspektive, Rundungen) — die Überschläge sind Augenwechsel im
// 80-ms-Takt, der Sprung eine reine Verschiebung; Flächen, Ränder und Augen sind harte Rechtecke (Palette).
const WUERFEL_AUGEN = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function RollenderWuerfel({ rollt }) {
  const ruhig = typeof window !== 'undefined' && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [wurf, setWurf] = useState({ n: 0, zahl: 5 });
  useEffect(() => {
    if (!rollt || ruhig) return;
    let timers = [], letzte = 0;
    const werfen = () => {
      timers.forEach(clearTimeout); timers = [];
      setWurf(w => {
        let zahl = 1 + Math.floor(Math.random() * 6);
        if (zahl === w.zahl) zahl = (zahl % 6) + 1;      // jedes Mal eine andere Zahl
        letzte = zahl;
        return { n: w.n + 1, zahl: 1 + Math.floor(Math.random() * 6) };
      });
      // Flug: drei wechselnde Zahlen, dann die Ziel-Zahl (ein Bild je 80 ms)
      for (let k = 1; k <= 3; k++) timers.push(setTimeout(() => setWurf(w => ({ n: w.n, zahl: k < 3 ? 1 + Math.floor(Math.random() * 6) : (letzte || w.zahl) })), 80 * k));
    };
    werfen();
    // v1409 (Al 25.9.): drastisch schneller — ein Wurf alle 0,4 s; Sprungdauer in style.css (.vscpu-wuerfel-sprung / vscpuSprung) passt dazu.
    const iv = setInterval(werfen, 400);
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  }, [rollt, ruhig]);
  return (
    <span className="vscpu-wuerfel-buehne" aria-hidden="true">
      <span key={wurf.n} className={'vscpu-wuerfel-sprung' + (wurf.n > 0 ? ' vscpu-wuerfel-sprung--an' : '')}>
        <span className={'vscpu-wuerfel vscpu-wuerfel-z' + wurf.zahl}>
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} className={WUERFEL_AUGEN[wurf.zahl].includes(i) ? 'an' : ''} />
          ))}
        </span>
      </span>
    </span>
  );
}

/** Zufalls-Kachel: laeuft durch die Gegner-Portraits, schneller bei Hover. */
function ZufallsGegnerBild({ gegner, schnell, width = 240 }) {
  const liste = Array.isArray(gegner) ? gegner.filter(g => g?.middleHero) : [];
  const [idx, setIdx] = useState(() => (liste.length ? Math.floor(Math.random() * liste.length) : 0));
  const ruhig = typeof window !== 'undefined' && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (ruhig || liste.length < 2) return;
    const iv = setInterval(() => setIdx(i => (i + 1 + Math.floor(Math.random() * (liste.length - 1))) % liste.length),
      schnell ? 120 : 900);
    return () => clearInterval(iv);
  }, [schnell, liste.length, ruhig]);
  const aktuell = liste[idx % Math.max(1, liste.length)];
  return (
    <div className={'vscpu-zufall' + (schnell ? ' vscpu-zufall--schnell' : '')} style={{ width, height: width * (398 / 594) }}>
      <div key={idx} className="vscpu-zufall-portrait">
        {aktuell && <HeroArtCrop heroName={aktuell.middleHero} width={width} />}
      </div>
      <span className="vscpu-zufall-frage pixel-font" aria-hidden="true">?</span>
      <RollenderWuerfel rollt={schnell} />
    </div>
  );
}

/** Schwebender Namens-Tooltip (Portal in <body>, position: fixed): bleibt innerhalb des Fensters und wird von keinem
 *  scrollbaren Rahmen abgeschnitten. Liegt unter dem Auslöser, bei Platzmangel darüber. */
function PpFloatTip({ text, cx, top, above }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: cx, top, vis: false });
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const left = Math.min(Math.max(cx - w / 2, 8), Math.max(8, vw - w - 8));
    const y = (top + h > vh - 8 && above - h >= 8) ? above - h : top;
    setPos({ left, top: y, vis: true });
  }, [text, cx, top, above]);
  return ReactDOM.createPortal(
    <div ref={ref} className="pp-float-tip" style={{ left: pos.left, top: pos.top, visibility: pos.vis ? 'visible' : 'hidden' }}>{text}</div>,
    document.body);
}

function HeroArtCrop({ heroName, width = 160, skinName = null }) {
  const src = skinName ? skinImageUrl(skinName) : (heroName ? cardImageUrl(heroName) : null);
  if (!src) {
    return (
      <div style={{
        width, height: width * (398 / 594),
        background: '#1a1a2e', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: 'var(--text2)', fontSize: 10, letterSpacing: 2,
      }}>NO ART</div>
    );
  }
  const scale = width / 594;
  const height = 398 * scale;
  return (
    <div style={{
      width, height,
      overflow: 'hidden',
      position: 'relative',
      background: '#08060c',
    }}>
      <img src={src} draggable={false}
        style={{
          position: 'absolute',
          left: -78 * scale,
          top: -175 * scale,
          transform: 'scale(' + scale + ')',
          transformOrigin: 'top left',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
}

// In-place registration modal for guests (opened from the VS CPU screen).
// Signs up + verifies without leaving the screen; on success it logs in as the
// new (non-guest) account, which routes the app to the main menu. `starterDeckId`
// carries the guest's currently-selected deck so the new account keeps it.
function GuestRegisterModal({ onClose, starterDeckId }) {
  const { setUser } = useContext(AppContext);
  // Escape schliesst nur das Fenster (Capture-Phase + stopImmediatePropagation: das Hauptmenue oeffnet sonst gleichzeitig die Abmeldefrage).
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [onClose]);
  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async (fn) => {
    setLoading(true); setError('');
    try { await fn(); } catch (e) { setError(e.message || 'Something went wrong'); }
    setLoading(false);
  };

  const submitSignup = () => run(async () => {
    if (!username.trim() || !email.trim() || !password) { setError('Fill in all fields'); return; }
    const data = await api('/auth/signup', { method: 'POST', body: JSON.stringify({ username: username.trim(), email: email.trim(), password }) });
    setPendingEmail(data.email); setCode(''); setInfo('We emailed you a 6-digit code.'); setStep('verify');
  });

  const submitVerify = () => run(async () => {
    if (!code.trim()) { setError('Enter the code from your email'); return; }
    const data = await api('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email: pendingEmail, code: code.trim(), starterDeckId: starterDeckId || undefined }) });
    // Log in as the new (non-guest) account → App routes to the main menu.
    window.AUTH_TOKEN = data.token;
    socket.emit('auth', data.token);
    if (data.isNewAccount) window._isNewAccount = true;
    setUser(data.user);
  });

  return (
    <div data-pp-gastreg="an" onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 12000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#12101f', border: '1px solid var(--accent)', borderRadius: 10, padding: '24px 26px', width: 340, maxWidth: '90vw', boxShadow: '0 0 30px rgba(0,0,0,.6)', position: 'relative' }}>
        <button onClick={onClose} title="Close" style={{ position: 'absolute', top: 8, right: 10, background: 'none', border: 'none', color: 'var(--text2)', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>×</button>
        <h2 className="pixel-font" style={{ fontSize: 15, color: 'var(--accent)', marginBottom: 4, textShadow: '0 0 16px var(--accent)' }}>CREATE ACCOUNT</h2>
        <div className="orbit-font" style={{ fontSize: 11, color: 'var(--text)', marginBottom: 16, letterSpacing: 1, lineHeight: 1.5 }}>Everything you unlocked as a guest — opponents, decks, SC, rewards — <b style={{ color: 'var(--accent)' }}>stays in your new account</b>.</div>
        {step === 'form' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input data-pp-tastatur="an" className="input" placeholder="Username" value={username} autoComplete="username" maxLength={10} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitSignup()} />
            <input data-pp-tastatur="an" className="input" type="email" placeholder="Email" value={email} autoComplete="email" onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitSignup()} />
            <input data-pp-tastatur="an" className="input" type="password" placeholder="Password" value={password} autoComplete="new-password" onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitSignup()} />
            {error && <div className="auth-msg auth-err">{error}</div>}
            <button className="btn btn-big" onClick={submitSignup} disabled={loading}>{loading ? '...' : 'SIGN UP'}</button>
            <div className="auth-fine">We'll email you a 6-digit code to confirm your address.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="auth-fine">We sent a 6-digit code to <b>{pendingEmail}</b>.</div>
            <input data-pp-tastatur="an" className="input auth-code" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" maxLength={6} value={code} autoFocus onChange={e => setCode(e.target.value.replace(/\D/g, ''))} onKeyDown={e => e.key === 'Enter' && submitVerify()} />
            {error && <div className="auth-msg auth-err">{error}</div>}
            {info && <div className="auth-msg auth-ok">{info}</div>}
            <button className="btn btn-big" onClick={submitVerify} disabled={loading}>{loading ? '...' : 'VERIFY & KEEP PLAYING'}</button>
            <div className="auth-link" onClick={() => { setStep('form'); setError(''); }}>← Back</div>
          </div>
        )}
      </div>
    </div>
  );
}

let _ppTutorialAssetsCache = null;   // Antwort von /api/tutorial-assets, fuer die Heldenfiguren unten
function SingleplayerScreen() {
  // Antonia-Praesenz auch hier, fuer den Tutorial-Zweig weiter unten.
  const antoniaHere2 = useAntoniaPresent();
  const { user, setUser, setScreen, notify, setBgmMode } = useContext(AppContext);
  // ★ TUTORIAL VORLADEN (Befund: der Start von Mission 1 ruckelte auf dem Handy, ebenso der erste Treffer): Karten und Heldenfiguren, die die
  // Missionen zeigen, werden schon hier im Leerlauf bereitgelegt — Kartenbilder gerendert und dekodiert, Heldenfiguren geladen
  // (inkl. der Umriss-Berechnung, die sonst beim ersten Auftritt im Spiel laeuft). Nichts davon blockiert das Menue: Leerlauf, eine Figur nach der anderen.
  useEffect(() => {
    let weg = false; const timers = [];
    const idle = (fn, ms) => { const t = setTimeout(() => { if (weg) return; if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 2500 }); else fn(); }, ms); timers.push(t); };
    idle(async () => {
      try {
        const a = (await window.ppTutorialVorwaermen()) || _ppTutorialAssetsCache;
        if (!a || weg) return;
        _ppTutorialAssetsCache = a;
        // Pixelbilder der grossen Zauber-Animation (kostet kalt Sekunden auf schwachen Handys, s. app-board.jsx).
        idle(() => { if (window.ppAnimVorwaermen) window.ppAnimVorwaermen('cataclysm'); }, 3500);
        // Magic Hammer (Mission 1, Magic Hammer/Heavy Hit der Starterdecks): das erste Pixelieren kostete mitten im Kampf 0,3–0,4 s (Ruckler vor Beatos Tod).
        idle(() => { if (window.ppAnimVorwaermen) window.ppAnimVorwaermen('magic_hammer', { w: 70, h: 90 }); }, 6500);
        const H = window.HeroIdleAnims;
        if (H && H.hole && H.slug) (a.heroes || []).forEach((n, i) => timers.push(setTimeout(() => { if (!weg) idle(() => { try { H.hole(H.slug(n)); } catch (e) { /* Vorladen ist optional */ } }, 0); }, 400 + i * 350)));
      } catch (e) { /* Vorladen ist optional */ }
    }, 800);
    return () => { weg = true; timers.forEach(clearTimeout); };
  }, []);
  const [opponents, setOpponents] = useState(null);          // null = loading
  const [personalDecks, setPersonalDecks] = useState([]);
  const [sampleDecks, setSampleDecks] = useState([]);
  const [selectedDeck, setSelectedDeck] = useState('');
  const [cpuBattleState, setCpuBattleState] = useState(null);
  const [starting, setStarting] = useState(false);
  const [search, setSearch] = useState('');
  const [tutorialBrowserOpen, setTutorialBrowserOpen] = useState(false); // Tutorial Raccoon
  // Kachelbreite: so viele Spalten wie passen, die Kacheln wachsen bis 300 px,
  // damit der Rahmen auch bei wenigen Gegnern gefuellt wirkt. Gemessen wird in
  // Layout-Pixeln (auf dem Handy liegt ein Zoom von .7 darueber).
  const gitterRef = useRef(null);
  const [kachel, setKachel] = useState({ breite: 248, spalten: 4 });
  useEffect(() => {
    const el = gitterRef.current; if (!el) return;
    const rechne = () => {
      const w = el.offsetWidth - 44;   // Innenabstand links/rechts
      const mind = window.ppIsPhone && window.ppIsPhone() ? 204 : 248, luecke = 20;
      const spalten = Math.max(1, Math.floor((w + luecke) / (mind + luecke)));
      const breite = Math.max(mind, Math.min(304, Math.floor((w - (spalten - 1) * luecke) / spalten)));
      setKachel(k => (k.breite === breite && k.spalten === spalten) ? k : { breite, spalten });
    };
    rechne();
    const ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(rechne) : null;
    if (ro) ro.observe(el); else window.addEventListener('resize', rechne);
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', rechne); };
  }, []);
  const [showRules, setShowRules] = useState(false); // in-place Rules overlay (guests)
  const cpuBattleRoom = useRef(null);
  const { tutorialList, tutorialAttemptState, startTutorialAttempt, onTutorialAttemptLeave } = useTutorialFlow(tutorialBrowserOpen);

  // Load gallery + caller's own decks (needed to resolve the player deck
  // for the match — we auto-pick their default, same as the old dropdown).
  const refreshGallery = useCallback(async () => {
    try {
      const gal = await api('/sample-decks/gallery');
      setOpponents(gal?.opponents || []);
    } catch (err) {
      notify(err.message || 'Load failed', 'error');
      setOpponents([]);
    }
  }, [notify]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [gal, mine, samples] = await Promise.all([
          api('/sample-decks/gallery'),
          api('/decks'),
          api('/sample-decks/owned'),
        ]);
        if (cancelled) return;
        const personal = mine?.decks || [];
        const sampleList = samples?.decks || [];
        setOpponents(gal?.opponents || []);
        (gal?.opponents || []).slice(0, 3).forEach(o => window.ppDeckVorwaermen(o.warm, false));
        setPersonalDecks(personal);
        setSampleDecks(sampleList);
        // Bootstrap the dropdown from the user's saved default (custom
        // deck, then pinned starter / structure deck, then first legal).
        const customDefault = personal.find(d => d.isDefault);
        const pinnedSampleId = user?.defaultSampleDeckId || null;
        const pinnedSample = pinnedSampleId ? sampleList.find(s => s.id === pinnedSampleId) : null;
        if (customDefault) setSelectedDeck(customDefault.id);
        else if (pinnedSample) setSelectedDeck(pinnedSample.id);
        else if (personal.length) setSelectedDeck(personal[0].id);
        else {
          const firstLegalSample = sampleList.find(s => isDeckLegal(s).legal);
          if (firstLegalSample) setSelectedDeck(firstLegalSample.id);
        }
      } catch (err) {
        if (!cancelled) { notify(err.message || 'Load failed', 'error'); setOpponents([]); }
      }
    })();
    return () => { cancelled = true; };
  }, [notify]);

  // Wiedereinstieg nach einem Neuladen: app-main legt den vom Server
  // gesendeten Zustand hier ab, weil unser eigener game_state-Listener
  // erst unten beim Einhängen registriert wird und das Ereignis sonst
  // verloren ginge. Einmal aufnehmen und den Zwischenspeicher leeren.
  useEffect(() => {
    const pending = window.__ppPendingCpuBattleState;
    if (!pending) return;
    window.__ppPendingCpuBattleState = null;
    cpuBattleRoom.current = pending.roomId;
    setCpuBattleState(pending);
  }, []);

  // CPU battle socket listeners
  useEffect(() => {
    const onGameState = (state) => {
      if (state.isCpuBattle) {
        cpuBattleRoom.current = state.roomId;
        setCpuBattleState(state);
      }
    };
    const onError = (msg, meta) => {
      console.error('[SP cpu_battle_error]', msg);
      setStarting(false);
      // Server ausgelastet (Zulassungsgrenze): ein ruhiger Hinweis im Spielstil statt der roten Fehlermeldung.
      if (meta && meta.busy && window.ppHinweis) { window.ppHinweis('The arena is packed right now!\nPlease try again in a minute.', { okText: 'OK' }); return; }
      notify('CPU battle error: ' + msg, 'error');
    };
    socket.on('game_state', onGameState);
    socket.on('cpu_battle_error', onError);
    return () => { socket.off('game_state', onGameState); socket.off('cpu_battle_error', onError); };
  }, [notify]);

  // Keep the gallery in sync when a battle unlocks a new opponent (the
  // ornate popup is handled globally; this just makes the new tile appear).
  useEffect(() => {
    const onUnlocked = () => refreshGallery();
    socket.on('opponents_unlocked', onUnlocked);
    return () => socket.off('opponents_unlocked', onUnlocked);
  }, [refreshGallery]);

  // BGM
  useEffect(() => {
    if (!setBgmMode) return;
    if (cpuBattleState && !cpuBattleState.result) {
      // Gegnerspezifisches Battle-Theme (1.8.). Der Server bestimmt den
      // Slug aus dem mittleren Helden des CPU-Decks und liefert ihn als
      // `cpuBgm`; fehlt er (kein Theme im Ordner), bleibt es beim
      // generischen Kampfthema.
      //
      // HIER ist die Stelle für Singleplayer — der gleichnamige Effekt
      // in app-main.jsx (PlayScreen) bedient nur den MEHRSPIELER-Weg.
      // Beim ersten Anlauf hatte ich nur diesen gepatcht, weshalb im
      // CPU-Kampf weiter `battle` gesetzt wurde.
      const mode = cpuBattleState.cpuBgm ? 'battle:' + cpuBattleState.cpuBgm : 'battle';
      if (window.__ppBgmLast !== mode) {
        window.__ppBgmLast = mode;
      }
      setBgmMode(mode);
    }
    // Ergebnis-Thema: solange der End-of-Battle-Screen eines CPU-Kampfes
    // steht, laeuft `win` bzw. `defeat` in Schleife. Erst wenn der
    // Zustand ganz verschwindet, geht es zurueck ins Menue-Thema.
    else if (cpuBattleState?.result && typeof cpuBattleState.result.winnerIdx === 'number') {
      setBgmMode(cpuBattleState.result.winnerIdx === cpuBattleState.myIndex ? 'win' : 'defeat');
    }
    // Tutorial-NIEDERLAGE: sofort aufs Niederlage-Thema.
    //
    // Warum nur die Niederlage: bei einem SIEG laeuft danach der
    // Outro-Dialog, und v184 haelt dafuer bewusst das Tutorial-Thema —
    // GameBoard schaltet dort erst mit der Fanfare auf `win`. Weil der
    // Effekt in GameBoard (Kind) VOR diesem hier (Elternteil) laeuft,
    // ueberschrieb dieser Effekt beim Ergebniswechsel das gerade
    // gesetzte `defeat` wieder mit dem Tutorial-Thema. Beim Sieg fiel es
    // nicht auf, weil die Fanfare dort erst SPAETER feuert (nach dem
    // Outro) und dieser Effekt bis dahin nicht erneut laeuft.
    else if (tutorialAttemptState?.result
             && typeof tutorialAttemptState.result.winnerIdx === 'number'
             && tutorialAttemptState.result.winnerIdx !== tutorialAttemptState.myIndex) setBgmMode('defeat');
    // Laufendes Tutorial ODER Sieg mit noch laufendem Outro: Tutorial-Thema.
    else if (tutorialAttemptState) setBgmMode(antoniaHere2 ? 'tutorialAntonia' : 'tutorial');
    else setBgmMode('menu');
    return () => { if (setBgmMode) setBgmMode('menu'); };
  }, [cpuBattleState, tutorialAttemptState, antoniaHere2, setBgmMode]);

  // Esc → back to menu (battle's own Esc handling takes priority). Gaeste haben das normale Hauptmenue.
  useEffect(() => {
    const h = (e) => {
      // The active board (CPU duel or tutorial mission) and the in-place Rules
      // overlay handle their own Escape, so don't also leave the screen here.
      if (e.key === 'Escape' && !cpuBattleState && !tutorialAttemptState && !showRules && !document.querySelector('[data-pp-gastreg]')) {   // Anmeldefenster offen: es schliesst sich selbst
        // The tutorial browser and guest-register modals trap Esc to close
        // themselves before it falls through to "leave the screen".
        if (tutorialBrowserOpen) { e.stopImmediatePropagation(); setTutorialBrowserOpen(false); return; }
        e.stopImmediatePropagation();
        setScreen('menu');
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [cpuBattleState, tutorialAttemptState, showRules, tutorialBrowserOpen, setScreen, setUser, user]);

  const startBattle = useCallback((opponentId) => {
    if (starting) return;
    // Resolve the deck the player picked in the dropdown first, with
    // fallbacks to any legal deck in case the selection is stale.
    const legalPersonal = personalDecks.filter(d => isDeckLegal(d).legal);
    const legalSample = sampleDecks.filter(d => isDeckLegal(d).legal);
    const selected = personalDecks.find(d => d.id === selectedDeck)
                  || sampleDecks.find(d => d.id === selectedDeck);
    const legalSelected = selected && isDeckLegal(selected).legal ? selected : null;
    // Das GEWAEHLTE Deck ist nicht spielbar: nicht stillschweigend ein anderes nehmen
    // (Tester: „ich wechsle das Deck, im Spiel ist trotzdem das alte") — Grund nennen.
    if (selected && !legalSelected) {
      const v = isDeckLegal(selected);
      notify(`"${selected.name}" is not a legal deck: ${(v.reasons || []).join(', ') || 'incomplete'}`, 'error');
      return;
    }
    const playerDeck = legalSelected
                    || legalPersonal.find(d => d.isDefault)
                    || legalPersonal[0]
                    || legalSample[0]
                    || null;
    if (!playerDeck) { notify('You need a legal deck to play', 'error'); return; }
    setStarting(true);
    socket.emit('start_cpu_battle', { playerDeckId: playerDeck.id, cpuDeckId: opponentId });
    if (window.playSFX) window.playSFX('match_found');
    // Safety reset in case no game_state arrives
    setTimeout(() => setStarting(false), 3000);
  }, [personalDecks, sampleDecks, selectedDeck, starting, notify]);

  // ★ Frisch freigeschaltetes Deck SOFORT waehlbar (Befund: im Victory-Screen fehlte es in der Deckauswahl): schaltet ein Sieg einen Gegner frei und schenkt dem Gast
  // dessen Deck (`deckAdded`), laedt die Liste der eigenen Decks neu — der Victory-Screen bekommt sie als `sampleDecks`.
  useEffect(() => {
    const onUnlocked = async (data) => {
      (data && data.opponents || []).forEach(o => o && window.ppDeckVorwaermen(o.warm, true));
      if (!data || !(data.opponents || []).some(o => o && o.deckAdded)) return;
      try { const r = await api('/sample-decks/owned'); if (r && r.decks) setSampleDecks(r.decks); } catch (e) { /* bleibt die alte Liste */ }
    };
    socket.on('opponents_unlocked', onUnlocked);
    return () => socket.off('opponents_unlocked', onUnlocked);
  }, []);

  // ★ DECK VORLADEN (Befund: Starthand und Mulligan ruckeln auf dem Handy): Beim Ziehen werden die Kartenbilder erst gezeichnet (Canvas, mehrere
  // Karten gleichzeitig) — Zeit, die das Ziehen kostet. Darum werden die Karten des GEWAEHLTEN Decks sowie die Figuren seiner Helden schon hier im
  // Leerlauf bereitgelegt (gerendert, im dauerhaften Cache gespeichert, dekodiert); beim Spielstart sind sie nur noch ein Speicher-Treffer.
  useEffect(() => {
    const d = personalDecks.find(x => x.id === selectedDeck) || sampleDecks.find(x => x.id === selectedDeck);
    if (!d) return undefined;
    let weg = false; const timers = [];
    const nm = (x) => (typeof x === 'string' ? x : (x && x.name) || null);
    const t = setTimeout(() => {
      if (weg) return;
      const run = () => {
        if (weg) return;
        try {
          const heroes = (d.heroes || []).map(h => h && h.hero).filter(Boolean);
          const abilities = (d.heroes || []).flatMap(h => h ? [h.ability1, h.ability2] : []).filter(Boolean);
          const names = Array.from(new Set([...(d.mainDeck || []), ...(d.potionDeck || []), ...heroes, ...abilities].map(nm).filter(Boolean)));
          if (window.CardImageShim && window.CardImageShim.warmDrip) window.CardImageShim.warmDrip(names, { heroes, abilities, front: true });
          const H = window.HeroIdleAnims;
          if (H && H.hole && H.slug) heroes.forEach((n, i) => timers.push(setTimeout(() => { if (!weg) { try { H.hole(H.slug(n)); } catch (e) { /* optional */ } } }, 600 + i * 400)));
        } catch (e) { /* Vorladen ist optional */ }
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 }); else run();
    }, 1500);
    return () => { weg = true; clearTimeout(t); timers.forEach(clearTimeout); };
  }, [personalDecks, sampleDecks, selectedDeck]);

  const onBattleLeave = useCallback(() => {
    const roomId = cpuBattleRoom.current;
    if (roomId) socket.emit('leave_game', { roomId });
    setCpuBattleState(null);
    cpuBattleRoom.current = null;
    setStarting(false);
    // Refresh so the gallery W/L reflects the outcome
    refreshGallery();
  }, [refreshGallery]);

  // Active tutorial mission — hand the whole screen to the board (same as a
  // CPU duel). The tutorial uses its own fixed decks, so no deck props apply.
  if (tutorialAttemptState) {
    const GameBoard = window.GameBoard;
    return (
      <GameBoard
        gameState={tutorialAttemptState}
        lobby={{ id: tutorialAttemptState.roomId }}
        onLeave={onTutorialAttemptLeave}
        decks={[]}
        sampleDecks={[]}
        selectedDeck={null}
        setSelectedDeck={() => {}}
      />
    );
  }

  // Rules overlay — guests can't navigate to the standalone Rules screen, so
  // render it in place with a Back that returns to the opponent picker.
  if (showRules) {
    return <RulesScreen onBack={() => setShowRules(false)} />;
  }

  // Active CPU battle — render the board and nothing else
  if (cpuBattleState) {
    const GameBoard = window.GameBoard;
    return (
      <GameBoard
        gameState={cpuBattleState}
        lobby={{ id: cpuBattleState.roomId }}
        onLeave={onBattleLeave}
        decks={personalDecks}
        sampleDecks={sampleDecks}
        selectedDeck={selectedDeck}
        setSelectedDeck={setSelectedDeck}
      />
    );
  }

  const hasAnyLegal = personalDecks.some(d => isDeckLegal(d).legal)
                   || sampleDecks.some(d => isDeckLegal(d).legal);

  // Filter the gallery by the search box (matches the visible hero name and
  // the deck name, case-insensitive). Ordering from the server is preserved.
  const q = search.trim().toLowerCase();
  const visibleOpponents = !q || opponents === null
    ? opponents
    : opponents.filter(op =>
        (op.middleHero || '').toLowerCase().includes(q)
        || (op.name || '').toLowerCase().includes(q));

  // Zurueck ins Hauptmenue — fuer Gaeste genauso wie fuer alle anderen Konten.
  const onBack = () => { setScreen('menu'); };

  return (
    <div className="screen-full" style={{ background: 'linear-gradient(180deg, #08060c 0%, #12101f 40%, #08060c 100%)', overflow: 'hidden' }}>
      {tutorialBrowserOpen && (
        <TutorialBrowserModal
          tutorialList={tutorialList}
          onClose={() => setTutorialBrowserOpen(false)}
          onStart={startTutorialAttempt}
          onViewRules={() => { setTutorialBrowserOpen(false); setShowRules(true); }}
        />
      )}
      {/* Kopfzeile ANGEPINNT (Als Vorgabe 17.8.): Deckauswahl, Gegnersuche
          und Titel bleiben beim Scrollen stehen. Inline statt in `.top-bar`,
          weil die Klasse von jedem Screen benutzt wird — hier scrollt der
          Inhalt im `screen-full`-Container, anderswo nicht.
          `position: relative` steht in der Klasse und ankert den zentrierten
          Titel; `sticky` uebernimmt diese Ankerrolle mit, der Titel bleibt
          also mittig. Der eigene Hintergrund (`--bg2`) ist schon gesetzt,
          sodass Inhalt sauber darunter durchlaeuft. */}
      <div className="top-bar" style={{ position: 'sticky', top: 0, zIndex: 30 }}>
        <button className="btn" onClick={onBack}>← BACK</button>
        {user?.isGuest && (
          // v1265 (Al 22.9.): so hoch wie BACK — die Inline-Verkleinerung
          // (5/16 px) ist raus, beide nehmen das `.btn`-Grundmass (v1260).
          <button className="btn" onClick={() => window.ppOpenGuestRegister && window.ppOpenGuestRegister()}>★ SIGN UP</button>
        )}
        <h2 className="orbit-font titel-links" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)' }}>CHOOSE OPPONENT!</h2>
        <div className="top-bar-abstand" style={{ flex: 1 }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            className="select"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Search opponents..."
            style={{ fontSize: 12, width: 200, padding: '4px 8px', paddingRight: search ? 24 : 8, borderColor: 'var(--player-color)', color: 'var(--text)' }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              title="Clear"
              style={{ position: 'absolute', right: 4, background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 2 }}
            >×</button>
          )}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          🃏 Deck:
          <PPDropdown value={selectedDeck} onChange={async id => {
              setSelectedDeck(id);
              // Mirror the Find Player dropdown: save the picked deck as
              // the user's default. Custom decks go through /decks/:id/
              // set-default; starter / structure decks go through /decks/
              // set-default-sample (which enforces structure-deck
              // ownership server-side).
              try {
                if (personalDecks.some(d => d.id === id)) {
                  await api('/decks/' + id + '/set-default', { method: 'POST' });
                  setPersonalDecks(prev => prev.map(d => ({ ...d, isDefault: d.id === id })));
                  setUser(u => u ? { ...u, defaultSampleDeckId: null } : u);
                } else if (sampleDecks.some(d => d.id === id)) {
                  await api('/decks/set-default-sample', { method: 'POST', body: JSON.stringify({ sampleDeckId: id }) });
                  setPersonalDecks(prev => prev.map(d => ({ ...d, isDefault: false })));
                  setUser(u => u ? { ...u, defaultSampleDeckId: id } : u);
                }
              } catch (err) { notify('Could not save your default deck: ' + (err?.message || 'unknown error'), 'error'); }
            }} style={{ fontSize: 12, minWidth: 180, padding: '4px 8px', borderColor: 'var(--player-color)', color: 'var(--text)' }}
            options={[
              ...personalDecks.map(d => ({ value: d.id, label: `${d.name} ${isDeckLegal(d).legal ? '✓' : '✗'}${d.isDefault ? ' ★' : ''}` })),
              ...(sampleDecks.filter(d => isDeckLegal(d).legal).length > 0 ? [{ value: '__sample_kopf', disabled: true, label: '── Sample Decks ──' }] : []),
              ...sampleDecks.filter(d => isDeckLegal(d).legal).map(d => ({ value: d.id, label: `📋 ${d.name}${user?.defaultSampleDeckId === d.id ? ' ★' : ''}` })),
            ]} />
        </div>
        <VolumeControl />
      </div>
      {/* Gerahmter Kasten wie im Hauptmenue (`ornate-frame pp-menuekasten`).
          Er fuellt den Platz unter der Kopfzeile mit Abstand ringsum und
          scrollt INNEN (`.vscpu-content`) — vorher scrollte die ganze
          Seite und der Kasten lief ohne Abschluss unten aus dem Bild. */}
      <div className="vscpu-rahmen ornate-frame pp-menuekasten">
      <div className="vscpu-content" ref={gitterRef} style={{ padding: '22px 22px 30px', boxSizing: 'border-box', width: '100%' }}>
        {!hasAnyLegal && (
          <div style={{ color: '#fe7476', textAlign: 'center', padding: '12px 16px', marginBottom: 20, border: '1px solid #fe7476', borderRadius: 4, background: 'rgba(254,116,118,.08)', fontSize: 12 }}>
            You need at least one legal deck to play. Edit a deck or pick a starter deck first.
          </div>
        )}
        {(() => {
          const oppTiles = (opponents && visibleOpponents) ? visibleOpponents : [];
          const bildB = kachel.breite - 32;   // Bildbreite = Kachel minus Rand und Innenabstand
          return (
          <div className="vscpu-mitte">
          {/* Zierleiste ueber dem Gitter: Pixel-Streifen links und rechts, in der Mitte die Zahl der Gegner. */}
          {oppTiles.length > 0 && (
            <div className="vscpu-leiste" aria-hidden="true">
              <span className="vscpu-leiste-streifen" />
              <span className="vscpu-leiste-text orbit-font">{oppTiles.length} OPPONENT{oppTiles.length === 1 ? '' : 'S'} UNLOCKED</span>
              <span className="vscpu-leiste-streifen" />
            </div>
          )}
          <div style={{
            display: 'grid',
            // Spaltenbreite kommt aus der Messung oben (`kachel`).
            gridTemplateColumns: 'repeat(auto-fit, ' + kachel.breite + 'px)',
            justifyContent: 'center',
            gap: 20,
          }}>
            {/* ★ v1370 (Als Wunsch): ZUFALLS-GEGNER als erste Kachel (oben
                links). Zieht aus ALLEN freigeschalteten Gegnern — die Galerie
                liefert nur freigeschaltete, und die Suche filtert hier bewusst
                nicht mit. Gaeste wie alle anderen. */}
            {Array.isArray(opponents) && opponents.length > 0 && (() => {
              const aktiv = hasAnyLegal && !starting;
              return (
                <VsCpuKachel key="__random_opponent" farbe="#f8ca21" zufall
                  disabled={!aktiv}
                  onClick={() => {
                    const op = opponents[Math.floor(Math.random() * opponents.length)];
                    if (op) startBattle(op.id);
                  }}
                  bild={(schnell) => <ZufallsGegnerBild gegner={opponents} schnell={schnell} width={bildB} />}
                  name="Random Opponent"
                  stempel="?"
                  fuss={<span className="vscpu-chip">{opponents.length} unlocked</span>}
                />
              );
            })()}
            {oppTiles.map(op => {
              const total = (op.wins || 0) + (op.losses || 0);
              return (
                <VsCpuKachel key={op.id} farbe="#f03232"
                  disabled={!hasAnyLegal || starting}
                  onClick={() => startBattle(op.id)}
                  bild={() => <HeroArtCrop heroName={op.middleHero} width={bildB} />}
                  stempel={(op.wins || 0) > 0 ? '★ BEATEN' : null}
                  name={op.middleHero || op.name}
                  fuss={<>
                    {total > 0 ? (
                      <>
                        <span className="vscpu-chip">W {op.wins || 0}</span>
                        <span className="vscpu-chip">L {op.losses || 0}</span>
                      </>
                    ) : (
                      <span className="vscpu-chip vscpu-chip--leise">No matches yet</span>
                    )}
                  </>}
                />
              );
            })}
          </div>
          {opponents === null && (
            <div style={{ textAlign: 'center', color: 'var(--text2)', padding: 40, fontSize: 13 }}>Loading opponents...</div>
          )}
          {opponents !== null && opponents.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text2)', padding: 40, fontSize: 13 }}>No opponents available yet.</div>
          )}
          {opponents !== null && opponents.length > 0 && visibleOpponents.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text2)', padding: 40, fontSize: 13 }}>No opponents match “{search.trim()}”.</div>
          )}
          {/* Gast: Hinweis, wie es weitergeht (siehe unlockRandomOpponent im Server). */}
          {user?.isGuest && oppTiles.length > 0 && (
            <div className="vscpu-leiste vscpu-leiste--fuss" aria-hidden="true">
              <span className="vscpu-leiste-streifen" />
              <span className="vscpu-leiste-text orbit-font">WIN A DUEL TO UNLOCK THE NEXT FOE</span>
              <span className="vscpu-leiste-streifen" />
            </div>
          )}
          </div>
          );
        })()}
      </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════

// Context menu sub-component

// ===== CROSS-FILE EXPORTS =====
window.AuthScreen = AuthScreen;
window.MainMenu = MainMenu;
window.getRank = getRank;
window.ProfileScreen = ProfileScreen;
window.PurchaseCelebration = PurchaseCelebration;
window.ShopScreen = ShopScreen;
window.SingleplayerScreen = SingleplayerScreen;
window.GuestRegisterModal = GuestRegisterModal;
window.HeroArtCrop = HeroArtCrop;
window.RulesScreen = RulesScreen;
// v809: Die Bundles reichen ihre Bausteine AUSDRUECKLICH ueber `window`
// weiter — wer hier fehlt, ist in den anderen Dateien schlicht nicht da.
// Genau daran hing v808: die Hintergrund-Partikel wurden nie gezeichnet,
// weil `MenuBackgroundParticles` in app-main.jsx ein unbekannter Name war.
window.MenuBackgroundParticles = MenuBackgroundParticles;
