// ═══════════════════════════════════════════════════════════════════
//  SINGLEPLAYER-AUSWAHL UND ARCADE-SPIELE
//  Hauptmenü › SINGLEPLAYER öffnet ein Fenster mit VS CPU und Arcade Games; dahinter die Liste aus /arcade/spiele.json.
//  Jedes Arcade-Spiel liegt vollständig in seinem Ordner `arcade/<id>/` (Regeln: CLAUDE.md, „Arcade-Spiele“) und läuft hier im iframe.
//  Nachrichten des Spiels ({ pp: 'arcade-frame', … }, siehe arcade/shared/bruecke.js):
//    { type: 'music', track }  Hintergrundmusik bgm_<track>.ogg, null = Menümusik
//    { type: 'menu', open }    Titel oder Pause offen: der Lautstärke-Knopf wird sichtbar      { type: 'exit' }  zurück ins Hauptmenü
//  Klänge ruft das Spiel direkt über window.parent.playSFX auf (gleiche Herkunft).
// ═══════════════════════════════════════════════════════════════════
// Startbilder der Spiele (`start` in spiele.json) schon beim Öffnen des Fensters laden: Beim Klick steht der Titel-Hintergrund sofort da, das Spiel lädt
// dahinter. Eingehängt wird das geladene Bild selbst, nicht noch einmal seine Adresse: Sonst fragt der Browser erst beim Server nach und es bleibt kurz dunkel.
const ppArcadeStart = {};
function ppArcadeVorladen(liste) {
  for (const sp of liste) if (sp.id && sp.start && !ppArcadeStart[sp.id]) { const i = new Image(); i.decoding = 'sync'; i.alt = ''; i.draggable = false; i.src = sp.start; if (i.decode) i.decode().catch(() => {}); ppArcadeStart[sp.id] = i; }
}
// VORSTART: Sobald das Singleplayer-Fenster aufgeht, lädt das erste Arcade-Spiel schon in einem unsichtbaren iframe (`data-wartet`: ohne Musik und Bewegung, siehe
// `freigabe` in arcade/shared/bruecke.js). ArcadeScreen zeigt genau diesen Rahmen; er hängt am body, weil ein iframe beim Umhängen im DOM neu laden würde.
const ppArcadeRahmen = { el: null, id: null };
function ppArcadeWeg() { if (ppArcadeRahmen.el) ppArcadeRahmen.el.remove(); ppArcadeRahmen.el = ppArcadeRahmen.id = null; }
function ppArcadeVorstart(id) {
  if (ppArcadeRahmen.id === id && ppArcadeRahmen.el && ppArcadeRahmen.el.isConnected) return ppArcadeRahmen.el;
  ppArcadeWeg(); const el = document.createElement('iframe'); el.className = 'arcade-rahmen'; el.title = 'Arcade Game'; el.allow = 'autoplay'; el.dataset.wartet = '1'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.src = '/arcade/' + id + '/index.html';
  document.body.appendChild(el); ppArcadeRahmen.el = el; ppArcadeRahmen.id = id; return el;
}
/** Größe der Spielfläche im Fenster; dieselbe Rechnung wie im Kopf von arcade/<spiel>/index.html. */
function ppArcadeMasse() {
  const d = window.devicePixelRatio || 1, voll = Math.min(window.innerWidth * d / 640, window.innerHeight * d / 360), ganz = Math.floor(voll), f = (ganz >= 1 && ganz / voll > .95 ? ganz : voll) / d;
  return { width: 640 * f, height: 360 * f };
}
const PP_ARCADE_GEHEIM = [{ geheim: true }, { geheim: true }, { geheim: true }, { geheim: true }];

function SingleplayerModal({ onClose, setScreen }) {
  const [liste, setListe] = useState(null);      // null = Auswahl VS CPU / Arcade, sonst die Spiele
  const klick = () => { if (window.playSFX) window.playSFX('ui_click'); };
  useEffect(() => { let zu = false; fetch('/arcade/spiele.json').then(r => r.json()).then(d => { ppArcadeVorladen(d.spiele); const erstes = d.spiele.find(sp => sp.id); if (erstes && !zu) ppArcadeVorstart(erstes.id); }).catch(() => { /* dann lädt es eben beim Start */ }); return () => { zu = true; if (!window.__ppArcadeStartet) ppArcadeWeg(); window.__ppArcadeStartet = false; }; }, []);
  useEffect(() => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const onKey = (e) => { if (e.key !== 'Escape') return; e.stopImmediatePropagation(); if (liste) setListe(null); else onClose(); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [liste, onClose]);
  const arcade = () => {
    klick();
    fetch('/arcade/spiele.json').then(r => r.json()).then(d => { ppArcadeVorladen(d.spiele); setListe(d.spiele); }).catch(() => setListe([{ id: 'moe-wars', name: 'MOE Wars' }, ...PP_ARCADE_GEHEIM]));
  };
  const starte = (sp) => { klick(); window.__ppArcadeSpiel = sp.id; window.__ppArcadeStartet = true; setScreen('arcade'); };
  return (
    <div className="arcade-schleier" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="menu-popup-dither pp-fenster arcade-fenster" role="dialog" aria-label="Singleplayer">
        <div className="pp-fenster-kopf arcade-kopf">
          {liste ? <button className="btn arcade-kopf-knopf" onClick={() => { klick(); setListe(null); }}>← Back</button> : <span />}
          <h3 className="orbit-font title-outline arcade-titel">{liste ? 'ARCADE GAMES' : 'SINGLEPLAYER'}</h3>
          <button className="btn arcade-kopf-knopf" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {!liste ? (
          // Reine Textknöpfe im Stil des Hauptmenüs (Spielgestalter 31.12.2026)
          <div className="menu-buttons arcade-knoepfe">
            <button data-sp="cpu" className="btn btn-big menu-nav-btn" onClick={() => { klick(); setScreen('singleplayer'); }}>
              <span className="menu-nav-label">VS CPU</span><PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
            <button data-sp="arcade" className="btn btn-big menu-nav-btn" onClick={arcade}>
              <span className="menu-nav-label">ARCADE GAMES</span><PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          </div>
        ) : (
          // Die Spiele selbst tragen ihr Kartenbild
          <div className="arcade-liste">
            {liste.map((sp, i) => (sp.id && !sp.geheim ? (
              <button key={i} className="btn arcade-zeile" data-arcade={sp.id} onClick={() => starte(sp)}>
                <span className="arcade-bild">{sp.bild && <img src={sp.bild} alt="" draggable={false} />}</span>
                <span className="arcade-zeile-text"><span className="arcade-name">{sp.name}</span><span className="arcade-text">{sp.text}</span></span>
                <PixelIcon name="pfeil" className="arcade-pfeil" />
              </button>
            ) : (
              <button key={i} className="btn arcade-zeile arcade-zeile--geheim" disabled>
                <span className="arcade-bild"><span>?</span></span>
                <span className="arcade-zeile-text"><span className="arcade-name">?????</span></span>
              </button>
            )))}
          </div>
        )}
      </div>
    </div>
  );
}
window.SingleplayerModal = SingleplayerModal;

function ArcadeScreen() {
  const { setScreen, setBgmMode } = useContext(AppContext);
  const [spiel] = useState(() => (/^[a-z0-9-]+$/.test(window.__ppArcadeSpiel || '') ? window.__ppArcadeSpiel : 'moe-wars'));
  const frameRef = useRef(null);
  const [regler, setRegler] = useState(false);     // Lautstärke-Knopf sichtbar (Titel, Pause)
  const [masse, setMasse] = useState(ppArcadeMasse);
  useEffect(() => { const f = () => setMasse(ppArcadeMasse()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useEffect(() => {
    const el = frameRef.current = ppArcadeVorstart(spiel), fokus = () => { try { el.focus(); el.contentWindow.focus(); } catch (e) { /* Fokus ist Komfort */ } };
    delete el.dataset.wartet; el.classList.add('arcade-rahmen--da'); el.removeAttribute('aria-hidden'); el.tabIndex = 0; el.addEventListener('load', fokus); fokus();
    let bereit = false;                              // Liegt der Fokus noch im Hauptfenster, gehen die Tasten trotzdem ans Spiel; lädt es noch, führt Escape zurück ins Menü
    const onTaste = (e) => {
      if (e.type === 'keydown' && e.code === 'Escape' && !bereit) { setScreen('menu'); return; }
      fokus(); try { el.contentWindow.dispatchEvent(new el.contentWindow.KeyboardEvent(e.type, { code: e.code, key: e.key, repeat: e.repeat })); } catch (err) { /* Seite noch nicht da */ }
    };
    const onDa = (e) => { if (e.source === el.contentWindow && e.data && e.data.pp === 'arcade-frame') bereit = true; };
    window.addEventListener('keydown', onTaste); window.addEventListener('keyup', onTaste); window.addEventListener('message', onDa);
    return () => { window.removeEventListener('keydown', onTaste); window.removeEventListener('keyup', onTaste); window.removeEventListener('message', onDa); ppArcadeWeg(); };
  }, [spiel]);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data || e.data.pp !== 'arcade-frame') return;
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      if (e.data.type === 'music') setBgmMode(typeof e.data.track === 'string' && /^[a-z0-9_]+$/.test(e.data.track) ? 'campaign:' + e.data.track : 'menu');
      else if (e.data.type === 'menu') setRegler(!!e.data.open);
      else if (e.data.type === 'exit') { setBgmMode('menu'); setScreen('menu'); }
    };
    window.addEventListener('message', onMsg);
    return () => { window.removeEventListener('message', onMsg); setBgmMode('menu'); };
  }, []);
  return (
    <React.Fragment>
      {/* Der Regler ist immer eingehängt: Er schaltet Musik und Klänge stumm, solange der Tab im Hintergrund ist (sonst liefe die Musik weiter). */}
      <div className="arcade-regler" style={regler ? undefined : { display: 'none' }}><VolumeControl /></div>
      <div className="arcade-root">{ppArcadeStart[spiel] && <div className="arcade-start" style={masse} ref={(el) => { if (el && el.firstChild !== ppArcadeStart[spiel]) el.replaceChildren(ppArcadeStart[spiel]); }} />}</div>
    </React.Fragment>
  );
}
window.ArcadeScreen = ArcadeScreen;
