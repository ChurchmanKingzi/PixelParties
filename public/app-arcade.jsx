// ═══════════════════════════════════════════════════════════════════
//  ARCADE-SPIELE
//  Hauptmenü › ARCADE öffnet die Liste aus /arcade/spiele.json (VS CPU hat daneben seinen eigenen halben Knopf).
//  Jedes Arcade-Spiel liegt vollständig in seinem Ordner `arcade/<id>/` (Regeln: CLAUDE.md, „Arcade-Spiele“) und läuft hier im iframe.
//  Nachrichten des Spiels ({ pp: 'arcade-frame', … }, siehe arcade/shared/bruecke.js):
//    { type: 'music', track }  Hintergrundmusik bgm_<track>.ogg, null = Menümusik
//    { type: 'abschluss' }     durchgespielt: Belohnung holen (POST /api/arcade/complete, einmal je Konto)      { type: 'abspann' }  jetzt zeigen
//    { type: 'menu', open }    Titel oder Pause offen: der Lautstärke-Knopf wird sichtbar      { type: 'exit' }  zurück ins Hauptmenü
//  Klänge ruft das Spiel direkt über window.parent.playSFX auf (gleiche Herkunft).
// ═══════════════════════════════════════════════════════════════════
// Startbilder der Spiele (`start` in spiele.json) schon beim Öffnen des Fensters laden: Beim Klick steht der Titel-Hintergrund sofort da, das Spiel lädt
// dahinter. Eingehängt wird das geladene Bild selbst, nicht noch einmal seine Adresse: Sonst fragt der Browser erst beim Server nach und es bleibt kurz dunkel.
const ppArcadeStart = {};
function ppArcadeVorladen(liste) {
  for (const sp of liste) if (sp.id && sp.start && !ppArcadeStart[sp.id]) { const i = new Image(); i.decoding = 'sync'; i.alt = ''; i.draggable = false; i.src = sp.start; if (i.decode) i.decode().catch(() => {}); ppArcadeStart[sp.id] = i; }
}
// VORSTART: Sobald die Arcade-Liste aufgeht, lädt das erste Arcade-Spiel (oder das, auf das man zeigt) schon in einem unsichtbaren iframe (`data-wartet`: ohne Musik und Bewegung, siehe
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

/** Liste der Spiele, einmal geladen; holt dabei gleich ihre Startbilder. */
let _ppArcadeListe = null;
function ppArcadeListe() {
  return _ppArcadeListe = _ppArcadeListe || fetch('/arcade/spiele.json').then(r => r.json()).then(d => { ppArcadeVorladen(d.spiele); return d.spiele; })
    .catch(() => { _ppArcadeListe = null; return [{ id: 'moe-wars', name: 'MOE Wars' }, ...PP_ARCADE_GEHEIM]; });
}
window.ppArcadeListe = ppArcadeListe;

function ArcadeModal({ onClose, setScreen }) {
  const [liste, setListe] = useState([{ geheim: true }, ...PP_ARCADE_GEHEIM]);
  const klick = () => { if (window.playSFX) window.playSFX('ui_click'); };
  useEffect(() => {
    let zu = false; ppArcadeListe().then((l) => { if (zu) return; setListe(l); const erstes = l.find(sp => sp.id); if (erstes) ppArcadeVorstart(erstes.id); });
    return () => { zu = true; if (!window.__ppArcadeStartet) ppArcadeWeg(); window.__ppArcadeStartet = false; };
  }, []);
  useEffect(() => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const onKey = (e) => { if (e.key !== 'Escape') return; e.stopImmediatePropagation(); onClose(); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  const starte = (sp) => { klick(); window.__ppArcadeSpiel = sp.id; window.__ppArcadeStartet = true; setScreen('arcade'); };
  return (
    <div className="arcade-schleier" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="menu-popup-dither pp-fenster arcade-fenster" role="dialog" aria-label="Arcade Games">
        <div className="pp-fenster-kopf arcade-kopf">
          <span />
          <h3 className="orbit-font title-outline arcade-titel">ARCADE GAMES</h3>
          <button className="btn arcade-kopf-knopf" onClick={onClose} aria-label="Close">✕</button>
        </div>
          {/* Die Spiele tragen ihr Kartenbild */}
          <div className="arcade-liste">
            {liste.map((sp, i) => (sp.id && !sp.geheim ? (
              <button key={i} className="btn arcade-zeile" data-arcade={sp.id} onMouseEnter={() => ppArcadeVorstart(sp.id)} onFocus={() => ppArcadeVorstart(sp.id)} onClick={() => starte(sp)}>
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
      </div>
    </div>
  );
}
window.ArcadeModal = ArcadeModal;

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
      if (window.__ppUnlockOffen) return;            // ein Belohnungsfenster liegt über dem Spiel
      if (e.type === 'keydown' && e.code === 'Escape' && !bereit) { setScreen('menu'); return; }
      fokus(); try { el.contentWindow.dispatchEvent(new el.contentWindow.KeyboardEvent(e.type, { code: e.code, key: e.key, repeat: e.repeat })); } catch (err) { /* Seite noch nicht da */ }
    };
    const onDa = (e) => { if (e.source === el.contentWindow && e.data && e.data.pp === 'arcade-frame') bereit = true; };
    window.addEventListener('keydown', onTaste); window.addEventListener('keyup', onTaste); window.addEventListener('message', onDa);
    return () => { window.removeEventListener('keydown', onTaste); window.removeEventListener('keyup', onTaste); window.removeEventListener('message', onDa); ppArcadeWeg(); };
  }, [spiel]);
  // Belohnung: kommt gleich beim Sieg vom Server, die Fenster (OpponentUnlockPopup) erscheinen aber erst nach dem Abspann oder beim Verlassen
  const lohn = useRef({ skins: [], zeigen: false });
  const zeigeLohn = () => { const l = lohn.current; if (l.zeigen) for (const s of l.skins.splice(0)) window.dispatchEvent(new CustomEvent('pp-skin-unlocked', { detail: s })); };
  const holeLohn = (versuch = 0) => {
    fetch('/api/arcade/complete', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: spiel }) })
      .then(r => { if (r.status >= 500) throw new Error('Server ' + r.status); return r.ok ? r.json() : { skins: [] }; })
      .then(d => { lohn.current.skins.push(...(d.skins || [])); zeigeLohn(); })
      .catch(() => { if (versuch < 4) setTimeout(() => holeLohn(versuch + 1), 2000 * (versuch + 1)); });
  };
  useEffect(() => () => { lohn.current.zeigen = true; zeigeLohn(); }, []);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data || e.data.pp !== 'arcade-frame') return;
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      if (e.data.type === 'music') setBgmMode(typeof e.data.track === 'string' && /^[a-z0-9_]+$/.test(e.data.track) ? 'campaign:' + e.data.track : 'menu');
      else if (e.data.type === 'abschluss') { lohn.current.zeigen = false; holeLohn(); }
      else if (e.data.type === 'abspann') { lohn.current.zeigen = true; zeigeLohn(); }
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
