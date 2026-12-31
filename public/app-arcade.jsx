// ═══════════════════════════════════════════════════════════════════
//  SINGLEPLAYER-AUSWAHL UND ARCADE-SPIELE
//  Hauptmenü › SINGLEPLAYER öffnet ein Fenster mit VS CPU und Arcade Games; dahinter die Liste aus /arcade/spiele.json.
//  Jedes Arcade-Spiel liegt vollständig in seinem Ordner `arcade/<id>/` (Regeln: CLAUDE.md, „Arcade-Spiele“) und läuft hier im iframe.
//  Nachrichten des Spiels ({ pp: 'arcade-frame', … }, siehe arcade/shared/bruecke.js):
//    { type: 'music', track }  Hintergrundmusik bgm_<track>.ogg, null = Menümusik      { type: 'exit' }  zurück ins Hauptmenü
//  Klänge ruft das Spiel direkt über window.parent.playSFX auf (gleiche Herkunft).
// ═══════════════════════════════════════════════════════════════════
const PP_ARCADE_GEHEIM = [{ geheim: true }, { geheim: true }, { geheim: true }, { geheim: true }];

function SingleplayerModal({ onClose, setScreen }) {
  const [liste, setListe] = useState(null);      // null = Auswahl VS CPU / Arcade, sonst die Spiele
  const klick = () => { if (window.playSFX) window.playSFX('ui_click'); };
  useEffect(() => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const onKey = (e) => { if (e.key !== 'Escape') return; e.stopImmediatePropagation(); if (liste) setListe(null); else onClose(); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [liste, onClose]);
  const arcade = () => {
    klick();
    fetch('/arcade/spiele.json').then(r => r.json()).then(d => setListe(d.spiele)).catch(() => setListe([{ id: 'moe-wars', name: 'MOE Wars' }, ...PP_ARCADE_GEHEIM]));
  };
  const starte = (sp) => { klick(); window.__ppArcadeSpiel = sp.id; setScreen('arcade'); };
  return (
    <div className="arcade-schleier" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="menu-popup-dither pp-fenster arcade-fenster" role="dialog" aria-label="Singleplayer">
        <div className="pp-fenster-kopf arcade-kopf">
          {liste ? <button className="btn arcade-kopf-knopf" onClick={() => { klick(); setListe(null); }}>← Back</button> : <span />}
          <h3 className="orbit-font title-outline arcade-titel">{liste ? 'ARCADE GAMES' : 'SINGLEPLAYER'}</h3>
          <button className="btn arcade-kopf-knopf" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {/* Reine Textknöpfe im Stil des Hauptmenüs (Spielgestalter 31.12.2026: keine Kartenbilder) */}
        <div className="menu-buttons arcade-knoepfe">
          {!liste ? (
            <>
              <button data-sp="cpu" className="btn btn-big menu-nav-btn" onClick={() => { klick(); setScreen('singleplayer'); }}>
                <span className="menu-nav-label">VS CPU</span><PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
              <button data-sp="arcade" className="btn btn-big menu-nav-btn" onClick={arcade}>
                <span className="menu-nav-label">ARCADE GAMES</span><PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
            </>
          ) : liste.map((sp, i) => (sp.id && !sp.geheim ? (
            <button key={i} data-arcade={sp.id} className="btn btn-big menu-nav-btn arcade-name" onClick={() => starte(sp)}>
              <span className="menu-nav-label">{sp.name}</span><PixelIcon name="pfeil" className="menu-nav-pfeil" /></button>
          ) : (
            <button key={i} className="btn btn-big menu-nav-btn arcade-geheim" disabled><span className="menu-nav-label">?????</span></button>
          )))}
        </div>
      </div>
    </div>
  );
}
window.SingleplayerModal = SingleplayerModal;

function ArcadeScreen() {
  const { setScreen, setBgmMode } = useContext(AppContext);
  const [spiel] = useState(() => (/^[a-z0-9-]+$/.test(window.__ppArcadeSpiel || '') ? window.__ppArcadeSpiel : 'moe-wars'));
  const frameRef = useRef(null);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data || e.data.pp !== 'arcade-frame') return;
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      if (e.data.type === 'music') setBgmMode(typeof e.data.track === 'string' && /^[a-z0-9_]+$/.test(e.data.track) ? 'campaign:' + e.data.track : 'menu');
      else if (e.data.type === 'exit') { setBgmMode('menu'); setScreen('menu'); }
    };
    window.addEventListener('message', onMsg);
    return () => { window.removeEventListener('message', onMsg); setBgmMode('menu'); };
  }, []);
  return (
    <div className="arcade-root">
      <iframe ref={frameRef} src={'/arcade/' + spiel + '/index.html'} title="Arcade Game" allow="autoplay" onLoad={() => { try { frameRef.current.focus(); } catch (e) { /* Fokus ist Komfort */ } }} />
    </div>
  );
}
window.ArcadeScreen = ArcadeScreen;
