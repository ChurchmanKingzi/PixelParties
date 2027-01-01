// ═══════════════════════════════════════════
//  PIXEL PARTIES — DECK BUILDER
//  DeckBuilder component and helpers
// ═══════════════════════════════════════════
const { useState, useEffect, useRef, useCallback, useMemo, useContext, useLayoutEffect } = React;
const { api, socket, AppContext, CardMini, cardImageUrl, skinImageUrl,
        isDeckLegal, countInDeck, hasNicolasHero, canAddCard, trimOverLimitCopies, typeColor, typeClass,
        sortDeckCards, shuffleArray, isCubeDeck, CUBE_SIZE } = window;
const { ALL_CARDS, CARDS_BY_NAME, AVAILABLE_CARDS, AVAILABLE_MAP, CARD_TYPES, SUBTYPES,
        SPELL_SCHOOLS, STARTING_ABILITIES, ARCHETYPES, SKINS_DB } = window;
let _persistedUnsaved = {};
let _persistedSectionHist = {};

// ═══════════════════════════════════════════
//  RARITIES — je KOPIE im Deck (Spec „Rarity-System", Client D)
//
//  Zustand: `deck.rarities = { main:[…], potion:[…], side:[…], heroes:[{hero,ability1,ability2} ×3] }`, parallel zu
//  mainDeck/potionDeck/sideDeck/heroes (gleiche Laenge/Reihenfolge) — genau die Form, die GET/PUT /api/decks tragen.
//  Besitz: `collection[Karte][rarity] = n` (GET /api/collection, nur >0); Common ist unbegrenzt.
//  Regel: ein Deck im Editor ist IMMER besitzkonsistent. `normalizeDeckRarities` stuft zu hohe Rarities herab (hoechste
//  noch freie Rarity darunter, sonst Common); mit `autoFill` bekommen Eintraege ohne Wert (neu hinzugefuegt) die
//  hoechste freigeschaltete freie Rarity.
//  `finite` (Pixel Academy, Kampagnen-Modus unten): die Sammlung zaehlt auch Commons (`coll[Karte].common = n`); jede Kopie
//  belegt eine besessene Kopie IRGENDEINER Rarity (erst die gewuenschte und darunter, dann darueber). Nur die Starting
//  Abilities der Helden sind als Common frei (sie gehoeren zum Helden).
//  `prefs` ({ Karte: rarity }, Rarity-Wahl der Galerie): neue Kopien (autoFill) bekommen die bevorzugte Rarity, solange davon
//  eine frei ist, sonst die hoechste freie. Ohne Wahl ebenfalls die hoechste freie.
// ═══════════════════════════════════════════
const RAR_FALLBACK = ['common', 'uncommon', 'rare', 'prismatic', 'super', 'storm', 'spectral', 'stained', 'umbra'];
const RAR_FALLBACK_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', prismatic: 'Prismatic', super: 'Super Rare', storm: 'Storm Rare', spectral: 'Spectral', umbra: 'Umbra', stained: 'Stained Rare' };
const rarOrder = () => (window.PpRarities && window.PpRarities.ORDER) || RAR_FALLBACK;
const rarLabel = (r) => ((window.PpRarities && window.PpRarities.LABEL) || RAR_FALLBACK_LABEL)[r] || r;
const HERO_FIELDS = ['hero', 'ability1', 'ability2'];
const rarOwnedCount = (coll, name, r) => {
  if (r === 'common') return Infinity;
  const e = coll && coll[name];
  return (e && Number(e[r])) || 0;
};

function normalizeDeckRarities(deck, coll, autoFill, finite, prefs) {
  if (!deck) return deck;
  const ORDER = rarOrder();
  const cube = isCubeDeck(deck);
  // Gedraftete Decks tragen TEMPORAERE Draft-Rarities (nicht in der Sammlung; der Server prueft sie nicht gegen den Besitz) → unveraendert lassen.
  const temp = deck.mode === 'drafted';
  const inR = deck.rarities || {};
  const heroesIn = Array.isArray(deck.heroes) ? deck.heroes : [];
  const nHeroes = Math.max(3, heroesIn.length);
  const used = Object.create(null);
  const valid = (r) => (typeof r === 'string' && ORDER.indexOf(r) > 0) ? r : (r === 'common' ? 'common' : null);
  // Eintraege: { name, want } je Kopie, in fester Zonenfolge (Helden, Main, Potion, Side).
  const out = { main: [], potion: [], side: [], heroes: [] };
  const pending = [];
  const claim = (name, want, abil) => {
    if (finite && !cube && !temp && name) {
      const u = used[name] || (used[name] = {});
      const frei = (r) => (u[r] || 0) < ((coll && coll[name] && Number(coll[name][r])) || 0);
      const w = ORDER.indexOf(want);
      for (let i = w; i >= 0; i--) { const r = ORDER[i]; if (abil && r === 'common') return 'common'; if (frei(r)) { u[r] = (u[r] || 0) + 1; return r; } }
      for (let i = w + 1; i < ORDER.length; i++) { const r = ORDER[i]; if (frei(r)) { u[r] = (u[r] || 0) + 1; return r; } }
      return 'common';
    }
    if (cube || !name || want === 'common') return 'common';
    if (temp) return want;
    const u = used[name] || (used[name] = {});
    for (let i = ORDER.indexOf(want); i > 0; i--) {
      const r = ORDER[i];
      if ((u[r] || 0) < rarOwnedCount(coll, name, r)) { u[r] = (u[r] || 0) + 1; return r; }
    }
    return 'common';
  };
  // Ist (noch) eine Kopie dieser Rarity frei? (gleiche Zaehlung wie `claim`)
  const isFree = (name, r, abil) => {
    const u = used[name] || {};
    if (finite && !cube && !temp) return (abil && r === 'common') || (u[r] || 0) < ((coll && coll[name] && Number(coll[name][r])) || 0);
    return r === 'common' || (u[r] || 0) < rarOwnedCount(coll, name, r);
  };
  const autoWant = (name, abil) => {
    const p = prefs && prefs[name];
    return (p && ORDER.indexOf(p) >= 0 && isFree(name, p, abil)) ? p : ORDER[ORDER.length - 1];
  };
  const slot = (arr, idx, name, want, abil) => {
    if (!name) { arr[idx] = 'common'; return; }
    const v = valid(want);
    if (v) arr[idx] = claim(name, v, abil);
    else if (autoFill && !temp) { arr[idx] = null; pending.push(() => { arr[idx] = claim(name, autoWant(name, abil), abil); }); }
    else arr[idx] = 'common';
  };
  for (let i = 0; i < nHeroes; i++) {
    const h = heroesIn[i] || {};
    const hr = (inR.heroes && inR.heroes[i]) || {};
    const o = { hero: 'common', ability1: 'common', ability2: 'common' };
    for (const f of HERO_FIELDS) slot(o, f, h[f], hr[f], f !== 'hero');
    out.heroes.push(o);
  }
  const zone = (sec, names) => {
    const arr = [];
    const inn = inR[sec] || [];
    (names || []).forEach((n, i) => slot(arr, i, n, inn[i]));
    out[sec] = arr;
  };
  zone('main', deck.mainDeck); zone('potion', deck.potionDeck); zone('side', deck.sideDeck);
  pending.forEach(f => f());
  if (JSON.stringify(out) === JSON.stringify(inR)) return deck;
  return { ...deck, rarities: out };
}

// Beim Umbau einer Zone die Rarities der unveraenderten Kopien mitnehmen: je Kartenname der Reihe nach (stabil), neue Eintraege = null.
function alignRarList(oldN, oldR, newN) {
  const pool = Object.create(null);
  (oldN || []).forEach((n, i) => { (pool[n] || (pool[n] = [])).push((oldR && oldR[i]) || null); });
  return (newN || []).map(n => { const p = pool[n]; return p && p.length ? p.shift() : null; });
}
function alignHeroRars(oldH, oldR, newH) {
  return (newH || []).map((h, i) => {
    const o = (oldH && oldH[i]) || {}, orr = (oldR && oldR[i]) || {}, r = {};
    for (const f of HERO_FIELDS) r[f] = (h && h[f] && o[f] === h[f]) ? (orr[f] || null) : null;
    return r;
  });
}
// Anzahl belegter Kopien je (Karte, Rarity) ueber alle Zonen des Decks. `ohneAbilityCommons` (Kampagnen-Modus): Common-Kopien
// der Starting Abilities zaehlen nicht (sie belegen keine besessene Kopie).
function rarUsedCounts(deck, ohneAbilityCommons) {
  const used = Object.create(null);
  const add = (n, r) => { if (!n) return; const u = used[n] || (used[n] = {}); u[r] = (u[r] || 0) + 1; };
  const R = deck.rarities || {};
  (deck.mainDeck || []).forEach((n, i) => add(n, (R.main && R.main[i]) || 'common'));
  (deck.potionDeck || []).forEach((n, i) => add(n, (R.potion && R.potion[i]) || 'common'));
  (deck.sideDeck || []).forEach((n, i) => add(n, (R.side && R.side[i]) || 'common'));
  (deck.heroes || []).forEach((h, i) => { for (const f of HERO_FIELDS) { const r = (R.heroes && R.heroes[i] && R.heroes[i][f]) || 'common'; if (ohneAbilityCommons && f !== 'hero' && r === 'common') continue; add(h && h[f], r); } });
  return used;
}
// Karten-Objekt mit gesetztem `rarity` (gecacht, damit CardMini stabile Objekte bekommt). Common = die nackte Karte.
const _rarCardCache = new Map();
function cardWithRarity(name, rarity) {
  const base = CARDS_BY_NAME[name];
  if (!base || !rarity || rarity === 'common') return base;
  const k = name + '|' + rarity;
  const hit = _rarCardCache.get(k);
  if (hit && hit.base === base) return hit.obj;
  const obj = { ...base, rarity };
  _rarCardCache.set(k, { base, obj });
  return obj;
}

// Eine Auswahlkarte im Rarity-Fenster: Kartenbild + voll animierte Rarity-Ebene (PpRarityFx.attach, animated:true).
function RarityOptionCard({ name, rarity, skins, selected, disabled, countText, onPick, width }) {
  const hostRef = useRef(null);
  useEffect(() => {
    const fx = window.PpRarityFx;
    if (!fx || !hostRef.current || rarity === 'common') return undefined;
    let h = null;
    try { h = fx.attach(hostRef.current, { card: CARDS_BY_NAME[name], rarity, animated: true }); } catch (e) { h = null; }
    return () => { try { h && h.destroy && h.destroy(); } catch (e) {} };
  }, [name, rarity]);
  return (
    <div className={'skin-gallery-item' + (selected ? ' skin-selected' : '')} data-rarity-option={rarity}
      style={{ ...(width ? { width } : null), ...(disabled ? { opacity: .5, cursor: 'default' } : null) }}
      onClick={() => { if (!disabled) onPick(rarity); }}>
      <div ref={hostRef} style={{ position: 'relative' }}>
        <img src={window.ppRarityUrl ? window.ppRarityUrl(cardImageUrl(name, skins), rarity) : cardImageUrl(name, skins)} draggable={false} />
      </div>
      <div className="skin-gallery-label" style={{ color: selected ? 'var(--text)' : undefined }}>
        {rarLabel(rarity)}{width ? <br /> : ' '}<span data-rarity-count={rarity}>{countText}</span>
      </div>
    </div>
  );
}

function CtxMenu({ x, y, items, onClose }) {
  useEffect(() => {
    const h = (e) => { if (!e.target.closest('.ctx-menu')) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  // v837: `fixed` im gezoomten Bildschirm — `x`/`y` kommen als Fenster-
  // pixel (clientX/Y), `left`/`top` zaehlen aber in Layoutpixeln.
  const p = window.ppLayoutXY(x, y);
  const maxX = window.innerWidth / p.s - 200, maxY = window.innerHeight / p.s - items.length * 40 - 10;
  return (
    <div className="ctx-menu" style={{ left: Math.min(p.x, maxX), top: Math.min(p.y, maxY) }}>
      {items.map((it, i) => (
        <div key={i} className={'ctx-menu-item' + (it.disabled ? ' disabled' : '')}
          onClick={() => { if (!it.disabled) { it.action(); onClose(); } }}>
          <span style={{ color: it.color || 'var(--text)' }}>{it.icon || ''}</span>
          {it.label}
        </div>
      ))}
    </div>
  );
}

// Drop target wrapper for deck sections (cross-section drops)
// Deck drag state — module level so CardMini can check it
window.deckDragState = null;

function DropSection({ sectionId, onDrop, onDragPos, children, className, style }) {
  const [over, setOver] = useState(false);
  const onDragOver = (e) => {
    e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(true);
    if (onDragPos) onDragPos(sectionId, e.clientX, e.clientY);
  };
  const onDragLeave = () => { setOver(false); if (onDragPos) onDragPos(null); };
  const handleDrop = (e) => {
    e.preventDefault(); setOver(false);
    if (onDragPos) onDragPos(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data && onDrop) onDrop(data, e.clientX, e.clientY);
    } catch {}
  };
  return (
    <div className={className || ''} style={{ ...style, outline: over ? '2px solid var(--accent)' : 'none' }}
      onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={handleDrop}>
      {children}
    </div>
  );
}

function DeckCardSlot({ children }) {
  return children;
}

function HeroSlot({ children }) {
  return <div>{children}</div>;
}

// Button with instant styled tooltip on hover
function TipBtn({ tip, children, ...props }) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const onEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // v837: Fenster- → Layoutpixel (gezoomter Bildschirm), siehe ppLayoutXY.
    setPos(window.ppLayoutXY(rect.left + rect.width / 2, rect.top, e.currentTarget));
    setShow(true);
  };
  return (
    <>
      <button {...props} onMouseEnter={onEnter} onMouseLeave={() => setShow(false)}>
        {children}
      </button>
      {show && (
        <div style={{
          position: 'fixed', left: pos.x, top: pos.y - 28, transform: 'translateX(-50%)',
          background: 'var(--bg2)', border: '1px solid var(--accent)', color: 'var(--text)',
          padding: '3px 10px', fontSize: 11, fontFamily: "var(--font-body), sans-serif", fontWeight: 600,
          whiteSpace: 'nowrap', zIndex: 9990, pointerEvents: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,.6)'
        }}>{tip}</div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════
//  PIXEL ACADEMY — Kampagnen-Modus des Deck-Editors
//  <DeckBuilder campaign={{ decks, owned, rarPref, onChange, onRarPref, onClose }} /> (public/app-academy.jsx):
//  • Decks: NUR die Decks der Kampagne (Spielstand der Academy), nie /api/decks des Kontos. Jeder Deck-Aufruf des Editors
//    geht an ppAcadDeckApi (Liste im Speicher); jede gespeicherte Aenderung meldet campaign.onChange(alle Decks).
//    „Default“ ist das Deck, mit dem Rowan spielt (S.deck der Academy).
//  • Karten: Galerie und Suche nur mit Karten aus campaign.owned ({ Karte: { common: n, rare: n, … } }, Commons zaehlen
//    mit). Nie mehr Kopien, als besessen sind (Starting Abilities gehoeren zum Helden und zaehlen nicht); die Rarity je
//    Kopie nur aus besessenen, freien Kopien (normalizeDeckRarities mit `finite`).
//  • Regeln der Academy zusaetzlich zu isDeckLegal (academy/src/cards-ui.js `problems`, server.js academyDeckFromClient):
//    kein Side Deck, Helden nur auf Heldenplaetzen, im Potion Deck nur Potions.
//  • Kein Konto-Zubehoer: keine Beispiel-/Struktur-Decks, keine Cubes, keine Skins, kein Import.
//  • Rarity-Wahl der Galerie: getrennt vom Konto im Spielstand der Academy (campaign.rarPref, Aenderungen an onRarPref).
// ═══════════════════════════════════════════
const ppAcadClone = (x) => JSON.parse(JSON.stringify(x));
function ppAcadOwnedTotal(owned, name) {
  const o = owned && owned[name]; let n = 0;
  if (o) for (const r of Object.keys(o)) n += Number(o[r]) || 0;
  return n;
}
// Belegte Kopien einer Karte im Deck (Main, Potion, Side, Heldenplaetze; Starting Abilities nicht).
function ppAcadUsed(deck, name) {
  let n = 0;
  for (const k of ['mainDeck', 'potionDeck', 'sideDeck']) for (const x of (deck && deck[k]) || []) if (x === name) n++;
  for (const h of (deck && deck.heroes) || []) if (h && h.hero === name) n++;
  return n;
}
function ppAcadCanAdd(owned, deck, name, sec) {
  const c = CARDS_BY_NAME[name];
  if (!c || sec === 'side') return false;
  if (sec !== 'hero' && c.cardType === 'Hero') return false;
  if (sec === 'potion' && c.cardType !== 'Potion') return false;
  if (!window.canAddCard(deck, name, sec)) return false;
  return ppAcadUsed(deck, name) < ppAcadOwnedTotal(owned, name);
}
// Zusaetzliche Gruende, warum ein Kampagnen-Deck nicht spielbar ist (zu isDeckLegal).
function ppAcadProblems(owned, deck) {
  const out = [];
  if (!deck) return out;
  if ((deck.sideDeck || []).length) out.push('No Side Deck in the Academy');
  const names = new Set([...(deck.mainDeck || []), ...(deck.potionDeck || []), ...(deck.heroes || []).map(h => h && h.hero).filter(Boolean)]);
  for (const n of names) {
    const u = ppAcadUsed(deck, n), o = ppAcadOwnedTotal(owned, n);
    if (u > o) out.push(n + ': you own ' + o + ', the deck uses ' + u);
  }
  if ((deck.mainDeck || []).some(n => CARDS_BY_NAME[n] && CARDS_BY_NAME[n].cardType === 'Hero')) out.push('Heroes belong in the Hero slots');
  if ((deck.potionDeck || []).some(n => CARDS_BY_NAME[n] && CARDS_BY_NAME[n].cardType !== 'Potion')) out.push('The Potion Deck may only contain Potions');
  return out;
}
// Deck-Aufrufe des Editors gegen die Kampagnen-Decks (gleiche Antworten wie /api/decks, nur im Speicher).
function ppAcadDeckApi(k) {
  const list = ppAcadClone(k.decks || []);
  const tell = () => { try { if (k.onChange) k.onChange(ppAcadClone(list)); } catch (e) { console.warn('[academy] Decks melden:', e); } };
  const neueId = () => 'acad-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const leer = () => [0, 1, 2].map(() => ({ hero: null, ability1: null, ability2: null }));
  const nm = (x, alt) => String(x || alt || 'Deck').trim().slice(0, 40) || 'Deck';
  const FELDER = ['name', 'heroes', 'mainDeck', 'potionDeck', 'rarities', 'coverCard'];
  const nein = () => { throw new Error('Not available in the Academy'); };
  if (list.length && !list.some(d => d.isDefault)) list[0].isDefault = true;
  return async (pfad, opts) => {
    const m = (opts && opts.method) || 'GET';
    const body = (opts && opts.body) ? JSON.parse(opts.body) : {};
    if (pfad === '/collection') return { rarities: ppAcadClone(k.owned || {}), galleryPref: ppAcadClone(k.rarPref || {}) };
    if (pfad === '/collection/gallery-pref' && m === 'PUT') {
      const pref = k.rarPref = Object.assign({}, k.rarPref || {});
      if (body.card && body.rarity) pref[body.card] = body.rarity; else if (body.card) delete pref[body.card];
      try { if (k.onRarPref) k.onRarPref(ppAcadClone(pref)); } catch (e) { console.warn('[academy] Rarity-Wahl melden:', e); }
      return { ok: true, galleryPref: ppAcadClone(pref) };
    }
    if (pfad === '/sample-decks/owned') return { decks: [] };
    if (pfad === '/shop/owned') return { owned: { skin: [] }, dupes: { skin: {} } };
    if (pfad === '/decks') {
      if (m === 'GET') return { decks: ppAcadClone(list) };
      if (m !== 'POST' || body.mode) nein();
      const d = { id: neueId(), name: nm(body.name), heroes: leer(), mainDeck: [], potionDeck: [], sideDeck: [], rarities: null, coverCard: '', skins: {}, isDefault: !list.length };
      list.push(d); tell();
      return { deck: ppAcadClone(d) };
    }
    const mm = /^\/decks\/([^/]+)(\/saveas)?$/.exec(pfad);
    const i = mm ? list.findIndex(d => d.id === mm[1]) : -1;
    if (i < 0) nein();
    if (mm[2]) {
      if (m !== 'POST') nein();
      const d = Object.assign(ppAcadClone(list[i]), { id: neueId(), name: nm(body.name, list[i].name), isDefault: false });
      list.push(d); tell();
      return { deck: ppAcadClone(d) };
    }
    if (m === 'GET') return { deck: ppAcadClone(list[i]) };
    if (m === 'DELETE') {
      if (list.length <= 1) nein();
      const war = list[i].isDefault;
      list.splice(i, 1);
      if (war) list[0].isDefault = true;
      tell();
      return { ok: true };
    }
    if (m === 'PUT') {
      const d = list[i];
      for (const f of FELDER) if (f in body) d[f] = ppAcadClone(body[f]);
      if ('name' in body) d.name = nm(body.name, d.name);
      d.sideDeck = [];
      if (body.isDefault === true) list.forEach((x, j) => { x.isDefault = j === i; });
      tell();
      return { deck: ppAcadClone(d) };
    }
    return nein();
  };
}

function DeckBuilder({ campaign } = {}) {
  const appCtx = useContext(AppContext);
  const { user, notify, setBgmMode } = appCtx;
  // Pixel Academy (siehe ppAcadDeckApi): eigene Deckliste, Sammlung als Grenze, „Menue“ fuehrt zurueck in die Academy.
  const kampagne = campaign || null;
  const kampRef = useRef(kampagne); kampRef.current = kampagne;
  const setScreen = kampagne
    ? () => { kampRef.current.onClose(); }
    : appCtx.setScreen;
  const api = useMemo(() => (kampagne ? ppAcadDeckApi(kampagne) : window.api), []);
  const kampOwned = kampagne ? (kampagne.owned || {}) : null;
  const canAddCard = kampagne ? (deck, name, sec) => ppAcadCanAdd(kampOwned, deck, name, sec) : window.canAddCard;
  const isDeckLegal = kampagne
    ? (deck) => { const v = window.isDeckLegal(deck); const extra = ppAcadProblems(kampOwned, deck); return extra.length ? { ...v, legal: false, reasons: [...(v.reasons || []), ...extra] } : v; }
    : window.isDeckLegal;
  // Besessene Kopien je (Karte, Rarity): im Spiel ist Common unbegrenzt; in der Academy zaehlen auch Commons, frei sind
  // dort nur die Common-Fassungen der Starting Abilities (`abil`).
  const ownCount = (name, r, abil) => kampagne
    ? ((abil && r === 'common') ? Infinity : ((kampOwned[name] && Number(kampOwned[name][r])) || 0))
    : rarOwnedCount(collection || {}, name, r);

  // Musik (v843): eigenes Thema, solange der Deck-Editor eingehaengt
  // ist; beim Verlassen zurueck aufs Menue. Gleiche Bauform wie im
  // ShopScreen — die Zuordnung Bildschirm → Thema bleibt beim Bildschirm
  // selbst statt in einer zentralen Tabelle in App. Die Datei steht in
  // `BGM_FILES.deckEditor` (app-main.jsx).
  useEffect(() => {
    if (!setBgmMode) return;
    setBgmMode('deckEditor');
    // Academy: die Musik der Kampagne stellt der Host beim Schliessen wieder her.
    return () => { if (!kampRef.current) setBgmMode('menu'); };
  }, [setBgmMode]);

  const [decks, setDecks] = useState([]);
  // Sammlung (GET /api/collection): { Kartenname: { uncommon: n, rare: n, … } } — nur Besitz > 0, Common ist implizit unbegrenzt.
  const [collection, setCollection] = useState(null);
  // Rarity-Fenster (Linksklick auf eine Deckkarte): { name, sec, idx, field, items }; aus der Galerie: { name, gallery: true, items }
  const [rarPick, setRarPick] = useState(null);
  // Rarity-Wahl der Galerie ({ Karte: rarity }, dauerhaft: im Spiel am Konto, in der Academy im Spielstand). Neue Kopien bekommen sie,
  // solange eine frei ist, sonst die hoechste freie (normalizeDeckRarities `prefs`). Ref, damit Hinzufuege-Callbacks den neuesten Stand lesen.
  const [galPref, setGalPref] = useState({});
  const galPrefRef = useRef(galPref); galPrefRef.current = galPref;
  // Das Rarity-Fenster einer Galeriekarte liegt ueber der Galerie (Portal in dieses Panel), nicht mittig ueber dem Deck.
  const galPanelRef = useRef(null);
  // Ein Klick ausserhalb der Galerie (Deck, Kopfleiste) schliesst das Galerie-Fenster wie der abgedunkelte Rand.
  const galOffen = !!(rarPick && rarPick.gallery);
  useEffect(() => {
    if (!galOffen) return undefined;
    const zu = (e) => { const el = galPanelRef.current; if (el && !el.contains(e.target)) setRarPick(null); };
    document.addEventListener('pointerdown', zu, true);
    return () => document.removeEventListener('pointerdown', zu, true);
  }, [galOffen]);
  // Rang-Rahmen der Skin-Karten (Duplikate aus dem Gacha): ohne sie fehlt der Rahmen an Skins im Deck-Editor
  const [skinDupes, setSkinDupes] = useState(null);
  useEffect(() => { let lebt = true; api('/shop/owned').then(d => { if (lebt) setSkinDupes((d && d.dupes && d.dupes.skin) || {}); }).catch(() => {}); return () => { lebt = false; }; }, []);
  const [activeIdx, setActiveIdx] = useState(0);
  // Ungespeichertes bleibt im Spiel ueber Besuche hinweg erhalten; Kampagnen-Decks (Spielstand, Speicherplaetze) nicht.
  const [unsaved, setUnsaved] = useState(kampagne ? {} : _persistedUnsaved);

  // Sync unsaved changes to module-level persistence
  useEffect(() => { if (!kampRef.current) _persistedUnsaved = unsaved; }, [unsaved]);
  const [loaded, setLoaded] = useState(false);
  const [sampleDecks, setSampleDecks] = useState([]);
  const [showSamples, setShowSamples] = useState(true); // legacy — kept so rename is minimal
  const [showStructures, setShowStructures] = useState(true);
  const [showStarters, setShowStarters] = useState(true);
  const [sampleActive, setSampleActive] = useState(-1);
  const isSampleMode = sampleActive >= 0;
  const [filters, setFilters] = useState({ name:'',effect:'',cardType:'',subtype:'',doubles:'',archetype:'',sa1:'',sa2:'',ss1:'',ss2:'',level:'',cost:'',hp:'',atk:'' });
  const [cardPage, setCardPage] = useState(0);
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState('');
  const [ctxMenu, setCtxMenu] = useState(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [historyTick, setHistoryTick] = useState(0);
  // ★ v1323 (Tester-Wunsch 23.9.): die Deckliste ist die STANDARD-Ansicht
  // beim Oeffnen des Editors.
  const [deckDropdownOpen, setDeckDropdownOpen] = useState(true);
  // Ein Weg fuer beide „New Deck"-Knoepfe (Liste und Werkzeugleiste).
  const neuesDeck = async () => {
    try { const data = await api('/decks', { method: 'POST', body: JSON.stringify({ name: 'Deck ' + (decks.length + 1) }) }); setDecks([...decks, data.deck]); setActiveIdx(decks.length); setSampleActive(-1); }
    catch (e) { notify(e.message, 'error'); }
  };
  // ★ Handy quer (Als Befund 2.11.: „der Filter-Bereich nimmt mehr Platz ein als die Kartengalerie"): die Filter starten eingeklappt, die Galerie
  // bekommt das ganze Panel; ▾ FILTERS klappt sie auf (dann höchstens knapp die Hälfte, style.css `.db-panel-right`).
  const [filtersCollapsed, setFiltersCollapsed] = useState(() => !!(window.matchMedia && window.matchMedia('(max-height: 500px)').matches));
  const galerieScrollRef = useRef(null);
  const istTouch = 'ontouchstart' in window;
  // Highlights the first 6 main-deck cards as a simulated starting hand (toggled by Shuffle/Sort)
  const [handHighlight, setHandHighlight] = useState(false);
  // Drop the highlight when switching to another deck
  useEffect(() => { setHandHighlight(false); }, [activeIdx, sampleActive]);
  const leftPanelRef = useRef(null);

  // Close the deck dropdown when clicking anywhere outside the left panel
  useEffect(() => {
    if (!deckDropdownOpen) return;
    const onDown = (e) => { if (leftPanelRef.current && !leftPanelRef.current.contains(e.target)) setDeckDropdownOpen(false); };
    window.addEventListener('mousedown', onDown, true);
    return () => window.removeEventListener('mousedown', onDown, true);
  }, [deckDropdownOpen]);

  // Per-section undo/redo history
  // deckId -> { main:{stack,idx}, heroes:{stack,idx}, potion:{stack,idx}, side:{stack,idx} }
  const shRef = useRef(kampagne ? {} : _persistedSectionHist);

  // Sync section history to module-level persistence
  useEffect(() => { if (!kampRef.current) _persistedSectionHist = shRef.current; });
  const getSH = (deckId, sec) => {
    if (!shRef.current[deckId]) shRef.current[deckId] = {};
    if (!shRef.current[deckId][sec]) shRef.current[deckId][sec] = { stack: [null], idx: 0 };
    return shRef.current[deckId][sec];
  };

  // Load decks + sample decks
  useEffect(() => {
    (async () => {
      // Die Beispiel-Decks haengen nicht von den eigenen ab: gleichzeitig anfragen statt hintereinander (ein Roundtrip weniger,
      // bevor das Kartengitter erscheint). Ausgewertet wird weiter erst nach den eigenen Decks.
      const sampleReq = api('/sample-decks/owned').catch(() => null);
      // Die Sammlung gehoert zum Deck-Zustand: erst mit ihr wird ein Deck besitzkonsistent angezeigt (Common-Rueckfall, falls der Abruf scheitert).
      const collReq = api('/collection').then(d => { if (d && d.galleryPref && typeof d.galleryPref === 'object') setGalPref(d.galleryPref); return (d && d.rarities) || {}; }).catch(() => ({}));
      try {
        const data = await api('/decks');
        if (data.decks && data.decks.length > 0) {
          setDecks(data.decks);
          // A specific deck was requested (e.g. the freshly-built Daily Deck);
          // open it and clear the one-shot request. Otherwise fall back to the
          // default deck.
          const requestedId = kampagne ? null : window._deckBuilderOpenDeckId;
          if (!kampagne) window._deckBuilderOpenDeckId = null;
          const reqIdx = requestedId != null ? data.decks.findIndex(d => d.id === requestedId) : -1;
          if (reqIdx >= 0) setActiveIdx(reqIdx);
          else {
            const defIdx = data.decks.findIndex(d => d.isDefault);
            if (defIdx >= 0) setActiveIdx(defIdx);
          }
        } else {
          const nd = await api('/decks', { method: 'POST', body: JSON.stringify({ name: 'My First Deck' }) });
          setDecks([nd.deck]);
        }
      } catch (e) { notify(e.message, 'error'); }
      try { const sd = await sampleReq; if (sd) setSampleDecks(sd.decks || []); } catch (e) { /* ignore */ }
      try { setCollection(await collReq); } catch (e) { setCollection({}); }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    const close = () => setCtxMenu(null);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, []);

  // Ref to track latest state for Escape handler (avoids stale closures)
  const escStateRef = useRef({});

  // Escape closes context menu / skin gallery, or checks unsaved before navigating away
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key !== 'Escape') return;
      const s = escStateRef.current;
      // Pop-ups close one level at a time. Rename input cancels back to
      // the deck header without leaving the deck editor; same for skin
      // gallery and context menu. Only when no overlay is open does
      // Escape navigate away (with the unsaved-changes guard).
      if (s.deckDropdownOpen) { e.preventDefault(); e.stopImmediatePropagation(); setDeckDropdownOpen(false); return; }
      if (s.renaming) { e.preventDefault(); e.stopImmediatePropagation(); setRenaming(false); setRenameVal(''); return; }
      if (s.showLeaveConfirm) { e.preventDefault(); e.stopImmediatePropagation(); setShowLeaveConfirm(false); setScreen('menu'); return; }
      if (s.rarPick) { e.preventDefault(); e.stopImmediatePropagation(); setRarPick(null); return; }
      if (s.skinGallery) { e.preventDefault(); e.stopImmediatePropagation(); setSkinGallery(null); return; }
      if (s.ctxMenu) { e.preventDefault(); e.stopImmediatePropagation(); setCtxMenu(null); return; }
      if (s.hasUnsaved && !s.isSampleMode) { e.preventDefault(); e.stopImmediatePropagation(); setShowLeaveConfirm(true); return; }
      setScreen('menu');
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, []);

  // Current deck with unsaved overlay
  const currentDeck = useMemo(() => {
    const base = isSampleMode ? sampleDecks[sampleActive] : decks[activeIdx];
    if (!base) return null;
    const overlay = unsaved[base.id];
    const merged = overlay
      ? { ...base, ...overlay, rarities: { ...(base.rarities || {}), ...(overlay.rarities || {}) } }
      : base;
    // Jede Quelle (Server, Beispiel-/Strukturdeck, Import, Kopie, Undo) laeuft hier gegen den Besitz: zu hohe Rarities werden herabgestuft,
    // fehlende `rarities` bedeuten Common. Ein nicht besessenes Deck erreicht den Editor nie.
    return normalizeDeckRarities(merged, collection || {}, false, !!kampagne);
  }, [decks, activeIdx, unsaved, sampleDecks, sampleActive, isSampleMode, collection]);

  // Section key mapping
  const SK = { main: 'mainDeck', heroes: 'heroes', potion: 'potionDeck', side: 'sideDeck' };

  // Update one or more sections with per-section history.
  // `rarChanges` ({ main:[…], potion:[…], side:[…], heroes:[{…}] }) traegt die Rarities je Kopie mit, wo die Aktion sie genau kennt
  // (Entfernen/Umsortieren/Verschieben/Tauschen). Ohne Angabe werden sie aus dem alten Stand abgeleitet (gleicher Name, gleiche Reihenfolge);
  // neue Kopien (null) bekommen automatisch die hoechste freigeschaltete freie Rarity. Danach wird alles gegen den Besitz normalisiert.
  const SEC_NAMES = { main: 'mainDeck', heroes: 'heroes', potion: 'potionDeck', side: 'sideDeck' };
  const updateSections = (changes, rarChanges) => {
    const base = isSampleMode ? sampleDecks[sampleActive] : decks[activeIdx];
    const deckId = base?.id;
    if (!deckId) return;
    const cd = currentDeck;
    const oldR = (cd && cd.rarities) || {};
    const secs = Array.from(new Set([...Object.keys(changes), ...Object.keys(rarChanges || {})]));
    const nextDeck = { ...cd, rarities: { ...oldR } };
    for (const sec of secs) {
      const nm = sec in changes ? changes[sec] : cd[SEC_NAMES[sec]];
      nextDeck[SEC_NAMES[sec]] = nm;
      if (rarChanges && rarChanges[sec]) nextDeck.rarities[sec] = rarChanges[sec];
      else if (sec === 'heroes') nextDeck.rarities.heroes = alignHeroRars(cd.heroes, oldR.heroes, nm);
      else nextDeck.rarities[sec] = alignRarList(cd[SEC_NAMES[sec]], oldR[sec], nm);
    }
    const norm = normalizeDeckRarities(nextDeck, collection || {}, true, !!kampagne, galPrefRef.current);
    const nr = norm.rarities;
    const rarOverlay = {};
    for (const sec of ['main', 'potion', 'side', 'heroes']) {
      if (secs.includes(sec) || JSON.stringify(nr[sec]) !== JSON.stringify(oldR[sec])) rarOverlay[sec] = nr[sec];
    }
    for (const sec of secs) {
      const h = getSH(deckId, sec);
      const truncated = h.stack.slice(0, h.idx + 1);
      truncated.push({ n: nextDeck[SEC_NAMES[sec]], r: nr[sec] });
      if (truncated.length > 51) truncated.shift();
      h.idx = truncated.length - 1;
      h.stack = truncated;
    }
    setUnsaved(prev => {
      const overlay = { ...(prev[deckId] || {}) };
      for (const sec of secs) overlay[SK[sec]] = nextDeck[SEC_NAMES[sec]];
      overlay.rarities = { ...(overlay.rarities || {}), ...rarOverlay };
      return { ...prev, [deckId]: overlay };
    });
    setHistoryTick(t => t + 1);
  };

  // Compat shim for old-style calls
  const updateCurrent = (changes) => {
    const mapped = {};
    if ('mainDeck' in changes) mapped.main = changes.mainDeck;
    if ('heroes' in changes) mapped.heroes = changes.heroes;
    if ('potionDeck' in changes) mapped.potion = changes.potionDeck;
    if ('sideDeck' in changes) mapped.side = changes.sideDeck;
    if (Object.keys(mapped).length > 0) updateSections(mapped);
  };

  // Per-section undo/redo
  const undoSection = (sec) => {
    const deckId = currentDeck?.id; if (!deckId) return;
    const h = getSH(deckId, sec); if (h.idx <= 0) return;
    h.idx--;
    const val = h.stack[h.idx];
    setUnsaved(prev => {
      const overlay = { ...(prev[deckId] || {}) };
      if (val === null) {
        delete overlay[SK[sec]];
        if (overlay.rarities) { const rr = { ...overlay.rarities }; delete rr[sec]; if (Object.keys(rr).length) overlay.rarities = rr; else delete overlay.rarities; }
      } else {
        overlay[SK[sec]] = val.n;
        overlay.rarities = { ...(overlay.rarities || {}), [sec]: val.r };
      }
      if (Object.keys(overlay).length === 0) { const n = { ...prev }; delete n[deckId]; return n; }
      return { ...prev, [deckId]: overlay };
    });
    setHistoryTick(t => t + 1);
  };
  const redoSection = (sec) => {
    const deckId = currentDeck?.id; if (!deckId) return;
    const h = getSH(deckId, sec); if (h.idx >= h.stack.length - 1) return;
    h.idx++;
    const val = h.stack[h.idx];
    setUnsaved(prev => {
      const overlay = { ...(prev[deckId] || {}), [SK[sec]]: val.n };
      overlay.rarities = { ...(overlay.rarities || {}), [sec]: val.r };
      return { ...prev, [deckId]: overlay };
    });
    setHistoryTick(t => t + 1);
  };
  const canUndoSec = (sec) => { const id = currentDeck?.id; const h = id && shRef.current[id]?.[sec]; return h && h.idx > 0; };
  const canRedoSec = (sec) => { const id = currentDeck?.id; const h = id && shRef.current[id]?.[sec]; return h && h.idx < h.stack.length - 1; };

  // ——— Server operations ———
  const saveCurrent = async () => {
    if (!currentDeck) return;
    try {
      const data = await api('/decks/' + currentDeck.id, {
        method: 'PUT',
        body: JSON.stringify({ name: currentDeck.name, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes, potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck, rarities: currentDeck.rarities, isDefault: currentDeck.isDefault, coverCard: currentDeck.coverCard || '', skins: currentDeck.skins || {} })
      });
      const newDecks = [...decks]; newDecks[activeIdx] = data.deck;
      const id = currentDeck.id;
      setUnsaved(prev => { const n = { ...prev }; delete n[id]; return n; });
      delete shRef.current[id];
      setHistoryTick(t => t + 1);
      setDecks(newDecks);
      notify('Deck saved!', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };

  const finishRename = async () => {
    if (renameVal.trim() && currentDeck) {
      const newName = renameVal.trim();
      setRenaming(false);
      try {
        if (isSampleMode) {
          // Sample deck rename → create a new real deck with this name and content
          const created = await api('/decks', { method: 'POST', body: JSON.stringify({ name: newName }) });
          await api('/decks/' + created.deck.id, { method: 'PUT', body: JSON.stringify({ name: newName, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes, potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck, rarities: currentDeck.rarities, isDefault: false }) });
          const final = await api('/decks/' + created.deck.id);
          const sampleId = currentDeck.id;
          setUnsaved(prev => { const n = { ...prev }; delete n[sampleId]; return n; });
          delete shRef.current[sampleId];
          const newDecks = [...decks, final.deck]; setDecks(newDecks); setActiveIdx(newDecks.length - 1); setSampleActive(-1);
          notify('Sample deck saved as "' + newName + '"!', 'success');
        } else {
          const data = await api('/decks/' + currentDeck.id, {
            method: 'PUT',
            body: JSON.stringify({ name: newName, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes, potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck, rarities: currentDeck.rarities, isDefault: currentDeck.isDefault, coverCard: currentDeck.coverCard || '', skins: currentDeck.skins || {} })
          });
          const newDecks = [...decks]; newDecks[activeIdx] = data.deck;
          const id = currentDeck.id;
          setUnsaved(prev => { const n = { ...prev }; delete n[id]; return n; });
          delete shRef.current[id];
          setHistoryTick(t => t + 1);
          setDecks(newDecks);
          notify('Deck renamed & saved!', 'success');
        }
      } catch (e) { notify(e.message, 'error'); }
    } else { setRenaming(false); }
  };

  const saveAs = async () => {
    if (!currentDeck) return;
    const newName = await window.ppPrompt('New deck name:', currentDeck.name + ' (Copy)', { okText: 'Save' });
    if (!newName) return;
    try {
      if (isSampleMode) {
        // Sample deck: create a brand new DB deck with the sample's content
        const created = await api('/decks', { method: 'POST', body: JSON.stringify({ name: newName }) });
        await api('/decks/' + created.deck.id, { method: 'PUT', body: JSON.stringify({ name: newName, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes, potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck, rarities: currentDeck.rarities, isDefault: false }) });
        const final = await api('/decks/' + created.deck.id);
        const sampleId = currentDeck.id;
        setUnsaved(prev => { const n = { ...prev }; delete n[sampleId]; return n; });
        delete shRef.current[sampleId];
        const newDecks = [...decks, final.deck]; setDecks(newDecks); setActiveIdx(newDecks.length - 1); setSampleActive(-1);
      } else {
        await api('/decks/' + currentDeck.id, { method: 'PUT', body: JSON.stringify({ name: currentDeck.name, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes, potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck, rarities: currentDeck.rarities, isDefault: currentDeck.isDefault, coverCard: currentDeck.coverCard || '', skins: currentDeck.skins || {} }) });
        const id = currentDeck.id;
        setUnsaved(prev => { const n = { ...prev }; delete n[id]; return n; });
        delete shRef.current[id];
        const data = await api('/decks/' + currentDeck.id + '/saveas', { method: 'POST', body: JSON.stringify({ name: newName }) });
        const newDecks = [...decks, data.deck]; setDecks(newDecks); setActiveIdx(newDecks.length - 1);
      }
      notify('Saved as "' + newName + '"!', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };

  const deleteDeck = async () => {
    if (isSampleMode || decks.length <= 1) return;
    if (!(await window.ppConfirm('Delete "' + currentDeck.name + '"?', { okText: 'Delete', gefahr: true }))) return;
    try {
      await api('/decks/' + currentDeck.id, { method: 'DELETE' });
      const id = currentDeck.id;
      const newDecks = decks.filter(d => d.id !== id);
      setUnsaved(prev => { const n = { ...prev }; delete n[id]; return n; });
      delete shRef.current[id];
      setDecks(newDecks); setActiveIdx(Math.min(activeIdx, newDecks.length - 1));
      notify('Deck deleted', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };

  const setDefault = async () => {
    const v = isDeckLegal(currentDeck);
    if (!v.legal) { notify('Deck must be legal to set as default', 'error'); return; }
    try {
      let deckId = currentDeck.id;
      // If it's a sample deck, save it as a real deck first
      if (isSampleMode) {
        const created = await api('/decks', { method: 'POST', body: JSON.stringify({ name: currentDeck.name }) });
        deckId = created.deck.id;
        const final = await api('/decks/' + deckId, { method: 'PUT', body: JSON.stringify({
          name: currentDeck.name, mainDeck: currentDeck.mainDeck, heroes: currentDeck.heroes,
          potionDeck: currentDeck.potionDeck, sideDeck: currentDeck.sideDeck || [], rarities: currentDeck.rarities, isDefault: true,
        }) });
        const sampleId = currentDeck.id;
        setUnsaved(prev => { const n = { ...prev }; delete n[sampleId]; return n; });
        delete shRef.current[sampleId];
        const newDecks = [...decks, final.deck].map(d => ({ ...d, isDefault: d.id === deckId }));
        setDecks(newDecks);
        setActiveIdx(newDecks.length - 1);
        setSampleActive(-1);
        notify('Sample deck saved & set as default!', 'success');
        return;
      }
      await api('/decks/' + deckId, { method: 'PUT', body: JSON.stringify({ isDefault: true }) });
      setDecks(decks.map((d, i) => ({ ...d, isDefault: i === activeIdx })));
      notify('Set as default deck!', 'success');
    } catch (e) { notify(e.message, 'error'); }
  };

  // ——— Card operations ———
  // Nicolas verlaesst das Team: Potions wandern aus dem Main ins Potion Deck (bis 15) — samt ihrer Rarity; der Rest bleibt in Reihenfolge.
  const nicolasAufraeumen = (mainN, mainR, potN, potR, dropOverflow, heroes) => {
    const main = [], mainRo = [], potion = [...(potN || [])], potionR = [...(potR || [])];
    // Durch „Secret Spice"-Artefakte gedeckte Potions bleiben im Main Deck (die ersten Kopien je Name).
    const deckNachher = { mainDeck: mainN || [], potionDeck: potN || [], heroes: heroes || [] };
    const gedeckt = {};
    (mainN || []).forEach((cn, i) => {
      const r = (mainR && mainR[i]) || null;
      if (CARDS_BY_NAME[cn]?.cardType === 'Potion' && (gedeckt[cn] || 0) < window.spiceMainDeckAllowance(deckNachher, cn)) {
        gedeckt[cn] = (gedeckt[cn] || 0) + 1;
        main.push(cn); mainRo.push(r);
      } else if (CARDS_BY_NAME[cn]?.cardType === 'Potion') {
        if (potion.length < 15) { potion.push(cn); potionR.push(r); }
      } else { main.push(cn); mainRo.push(r); }
    });
    return { main, mainR: mainRo, potion, potionR };
  };
  const addCardTo = useCallback((cardName, section) => {
    if (!currentDeck) return false;
    const card = CARDS_BY_NAME[cardName];
    if (!card) return false;
    const addOk = () => { if (window.playSFX) window.playSFX('draw'); };
    if (section === 'main') {
      if (!canAddCard(currentDeck, cardName, 'main')) return false;
      updateSections({ main: [...(currentDeck.mainDeck || []), cardName] });
      addOk();
      return true;
    }
    if (section === 'potion') {
      if (!canAddCard(currentDeck, cardName, 'potion')) return false;
      updateSections({ potion: [...(currentDeck.potionDeck || []), cardName] });
      addOk();
      return true;
    }
    if (section === 'side') {
      if (!canAddCard(currentDeck, cardName, 'side')) return false;
      updateSections({ side: [...(currentDeck.sideDeck || []), cardName] });
      addOk();
      return true;
    }
    if (section === 'hero') {
      if (!canAddCard(currentDeck, cardName, 'hero')) return false;
      const heroes = [...(currentDeck.heroes || [{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null }])];
      const slot = heroes.findIndex(h => !h || !h.hero);
      if (slot < 0) return false;
      heroes[slot] = { hero: cardName, ability1: card.startingAbility1 || null, ability2: card.startingAbility2 || null };
      updateSections({ heroes });
      addOk();
      return true;
    }
    return false;
  }, [currentDeck, unsaved, decks, activeIdx]);

  // Add a card at a specific index within a section
  const addCardAt = useCallback((cardName, section, idx) => {
    if (!currentDeck) return false;
    if (!canAddCard(currentDeck, cardName, section)) return false;
    const keyMap = { main: 'mainDeck', potion: 'potionDeck', side: 'sideDeck' };
    const key = keyMap[section];
    if (!key) return addCardTo(cardName, section); // Delegated call plays its own SFX.
    const arr = [...(currentDeck[key] || [])];
    arr.splice(Math.min(idx, arr.length), 0, cardName);
    updateSections({ [section]: arr });
    if (window.playSFX) window.playSFX('draw');
    return true;
  }, [currentDeck, unsaved, decks, activeIdx]);

  // Add hero to a specific slot (or first free), with swap if occupied
  const addCardToHeroSlot = useCallback((cardName, targetSlot) => {
    if (!currentDeck) return false;
    const card = CARDS_BY_NAME[cardName];
    if (!card || card.cardType !== 'Hero') return false;
    const heroes = [...(currentDeck.heroes || [{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null }])].map(h => ({ ...h }));
    let slot = targetSlot != null ? targetSlot : heroes.findIndex(h => !h || !h.hero);
    if (slot < 0 || slot > 2) return false;
    // Defer per-name copy limits (including the multi-team exception
    // for Peter Röll) to the shared canAddCard helper. When the drop
    // target is an OCCUPIED slot, probe against a deck where that slot
    // is cleared — that's how "drop a Hero on a pre-existing one to
    // replace it" stays consistent with the legality rules (no
    // duplicates, etc.) without forcing the player to manually remove
    // the old Hero first.
    const probeDeck = heroes[slot]?.hero
      ? { ...currentDeck, heroes: heroes.map((h, i) => i === slot ? { hero: null, ability1: null, ability2: null } : h) }
      : currentDeck;
    if (!canAddCard(probeDeck, cardName, 'hero')) return false;
    const replacedHero = heroes[slot]?.hero;
    heroes[slot] = { hero: cardName, ability1: card.startingAbility1 || null, ability2: card.startingAbility2 || null };
    // Rarities der Helden-Zone: der neue Held samt Starting Abilities bekommt je die hoechste freie Rarity (null = automatisch).
    const heroRars = (currentDeck.rarities?.heroes || []).map(r => ({ ...r }));
    heroRars[slot] = { hero: null, ability1: null, ability2: null };
    // Nicolas removal cleanup: if replacing Nicolas with another hero, move potions out of main deck
    if (replacedHero === 'Nicolas, the Hidden Alchemist' && cardName !== 'Nicolas, the Hidden Alchemist') {
      const m = nicolasAufraeumen(currentDeck.mainDeck, currentDeck.rarities?.main, currentDeck.potionDeck, currentDeck.rarities?.potion, false, heroes);
      updateSections({ heroes, main: m.main, potion: m.potion }, { heroes: heroRars, main: m.mainR, potion: m.potionR });
    } else {
      // Wird ein Held ERSETZT, kann damit auch eine Deckbauklausel
      // wegfallen (Cecilia). Gleiche Aufraeumung wie beim Entfernen.
      const getrimmt = isCubeDeck(currentDeck)
        ? currentDeck
        : trimOverLimitCopies({ ...currentDeck, heroes });
      updateSections({
        heroes,
        main: getrimmt.mainDeck, potion: getrimmt.potionDeck, side: getrimmt.sideDeck,
      }, { heroes: heroRars });
    }
    if (window.playSFX) window.playSFX('draw');
    return true;
  }, [currentDeck, unsaved, decks, activeIdx]);

  const removeFrom = useCallback((cardName, section, index) => {
    if (!currentDeck) return;
    if (window.playSFX) window.playSFX('discard');
    const removeOne = (arr, idx) => { const n = [...arr]; if (idx != null) n.splice(idx, 1); else { const i = n.indexOf(cardName); if (i >= 0) n.splice(i, 1); } return n; };
    // Dieselbe Kopie (gleicher Index) fliegt aus der Rarity-Liste — nicht irgendeine mit demselben Namen.
    const removeIdx = (arr, idx) => (idx != null ? idx : arr.indexOf(cardName));
    const dropAt = (arr, i) => { const n = [...(arr || [])]; if (i >= 0 && i < n.length) n.splice(i, 1); return n; };
    const rarsOf = (sec) => currentDeck.rarities?.[sec] || [];
    // Auto-Trim nach dem Entfernen: „The Sacred Jewel" (4-Kopien-Schwelle fuer 5 Artifacts), Cecilia, Sacred Mirror usw. —
    // `trimOverLimitCopies` ist bei einem regelkonformen Deck wirkungslos; Cube-Decks bleiben aussen vor (keine Kopiengrenze).
    const maybeAutoTrim = (draftDeck) => (
      isCubeDeck(draftDeck) ? draftDeck : trimOverLimitCopies(draftDeck)
    );
    // Entfernen + Auto-Trim: die Rarities der uebrigen Kopien werden aus dem Zwischenstand (nach dem Entfernen) abgeleitet.
    const removeAndTrim = (sec, key) => {
      const arr = currentDeck[key] || [];
      const i = removeIdx(arr, index);
      const mid = { ...currentDeck, [key]: removeOne(arr, index) };
      const midR = { ...currentDeck.rarities, [sec]: dropAt(rarsOf(sec), i) };
      const next = maybeAutoTrim(mid);
      updateSections({ main: next.mainDeck, potion: next.potionDeck, side: next.sideDeck }, {
        main: alignRarList(mid.mainDeck, midR.main, next.mainDeck),
        potion: alignRarList(mid.potionDeck, midR.potion, next.potionDeck),
        side: alignRarList(mid.sideDeck, midR.side, next.sideDeck),
      });
    };
    if (section === 'main') removeAndTrim('main', 'mainDeck');
    else if (section === 'potion') removeAndTrim('potion', 'potionDeck');
    else if (section === 'side') removeAndTrim('side', 'sideDeck');
    else if (section === 'hero') {
      const heroes = [...(currentDeck.heroes || [])];
      // Prefer the explicit slot index when provided so multi-team
      // duplicates (Peter Röll) can be removed individually instead of
      // findIndex always picking the leftmost copy.
      const slot = (typeof index === 'number' && heroes[index]?.hero === cardName)
        ? index
        : heroes.findIndex(h => h && h.hero === cardName);
      if (slot >= 0) heroes[slot] = { hero: null, ability1: null, ability2: null };
      const heroRars = (currentDeck.rarities?.heroes || []).map(r => ({ ...r }));
      if (slot >= 0) heroRars[slot] = { hero: 'common', ability1: 'common', ability2: 'common' };
      // Nicolas removal: move main deck Potions back to potion deck
      if (cardName === 'Nicolas, the Hidden Alchemist') {
        // Move as many as possible to potion deck (cap 15); overflow is removed from the deck entirely.
        const m = nicolasAufraeumen(currentDeck.mainDeck, rarsOf('main'), currentDeck.potionDeck, rarsOf('potion'), true, heroes);
        updateSections({ heroes, main: m.main, potion: m.potion }, { heroes: heroRars, main: m.mainR, potion: m.potionR });
      } else {
        // Verlaesst Cecilia das Team, faellt die 6-Kopien-Erlaubnis weg —
        // dieselbe Aufraeumung wie beim Sacred Jewel, nur ueber den
        // Heldenplatz. `maybeAutoTrim` entscheidet selbst, ob es etwas
        // zu tun gibt.
        const getrimmt = maybeAutoTrim({ ...currentDeck, heroes });
        updateSections({
          heroes,
          main: getrimmt.mainDeck, potion: getrimmt.potionDeck, side: getrimmt.sideDeck,
        }, { heroes: heroRars });
      }
    }
  }, [currentDeck, unsaved, decks, activeIdx]);

  // Within-section reordering
  const reorderInSection = useCallback((section, fromIdx, toIdx) => {
    if (!currentDeck) return;
    const keyMap = { main: 'mainDeck', potion: 'potionDeck', side: 'sideDeck' };
    const arr = [...(currentDeck[keyMap[section]] || [])];
    if (fromIdx === toIdx || fromIdx + 1 === toIdx) return;
    const [card] = arr.splice(fromIdx, 1);
    const adjusted = toIdx > fromIdx ? toIdx - 1 : toIdx;
    arr.splice(adjusted, 0, card);
    // Die Rarity wandert mit ihrer Kopie.
    const rars = [...(currentDeck.rarities?.[section] || [])];
    const [rar] = rars.splice(fromIdx, 1);
    rars.splice(adjusted, 0, rar);
    updateSections({ [section]: arr }, { [section]: rars });
  }, [currentDeck, unsaved, decks, activeIdx]);

  // Hero swapping
  const swapHeroes = useCallback((fromIdx, toIdx) => {
    if (!currentDeck) return;
    const heroes = [...(currentDeck.heroes || [])].map(h => ({ ...h }));
    [heroes[fromIdx], heroes[toIdx]] = [heroes[toIdx], heroes[fromIdx]];
    const hr = (currentDeck.rarities?.heroes || []).map(r => ({ ...r }));
    if (hr[fromIdx] && hr[toIdx]) [hr[fromIdx], hr[toIdx]] = [hr[toIdx], hr[fromIdx]];
    updateSections({ heroes }, { heroes: hr });
  }, [currentDeck, unsaved, decks, activeIdx]);

  // Auto-add (right-click DB card)
  const autoAdd = useCallback((cardName) => {
    const card = CARDS_BY_NAME[cardName];
    if (!card) return;
    // Cube Draft: every legal card lands in the single main pool.
    if (isCubeDeck(currentDeck)) { addCardTo(cardName, 'main'); return; }
    if (card.cardType === 'Hero') addCardTo(cardName, 'hero');
    else if (card.cardType === 'Potion') addCardTo(cardName, 'potion');
    else addCardTo(cardName, 'main');
  }, [addCardTo, currentDeck]);

  // Cover card management — auto-saves immediately (cover only, not rest of deck)
  const setCoverCard = useCallback(async (cardName) => {
    const base = isSampleMode ? sampleDecks[sampleActive] : decks[activeIdx];
    const deckId = base?.id;
    if (!deckId) return;
    // Update local state immediately for visual feedback
    if (!base.isSample) {
      const newDecks = [...decks];
      newDecks[activeIdx] = { ...newDecks[activeIdx], coverCard: cardName };
      setDecks(newDecks);
      // Also clear from unsaved overlay if it was there
      setUnsaved(prev => {
        const overlay = prev[deckId];
        if (!overlay) return prev;
        const n = { ...prev, [deckId]: { ...overlay } };
        delete n[deckId].coverCard;
        if (Object.keys(n[deckId]).length === 0) delete n[deckId];
        return n;
      });
      // Save just the cover card to the server
      try {
        await api('/decks/' + deckId, { method: 'PUT', body: JSON.stringify({ coverCard: cardName || '' }) });
      } catch (e) { /* silent */ }
    } else {
      // For sample decks, just use unsaved overlay (can't save to server)
      setUnsaved(prev => ({
        ...prev,
        [deckId]: { ...(prev[deckId] || {}), coverCard: cardName }
      }));
    }
  }, [decks, activeIdx, sampleDecks, sampleActive, isSampleMode]);

  // Auto-clear cover card if it's no longer in any section
  useEffect(() => {
    if (!currentDeck?.coverCard) return;
    const allCards = [
      ...(currentDeck.mainDeck || []),
      ...(currentDeck.potionDeck || []),
      ...(currentDeck.sideDeck || []),
      ...(currentDeck.heroes || []).filter(h => h?.hero).map(h => h.hero),
    ];
    if (!allCards.includes(currentDeck.coverCard)) {
      setCoverCard('');
    }
  }, [currentDeck?.mainDeck, currentDeck?.potionDeck, currentDeck?.sideDeck, currentDeck?.heroes]);

  // Skin management — auto-saves immediately (like cover card)
  const [skinGallery, setSkinGallery] = useState(null); // { cardName, skins: [...] }
  const [ownedSkins, setOwnedSkins] = useState(null); // Set of owned skin IDs (null = loading)

  // Load owned skins from shop
  useEffect(() => {
    (async () => {
      try {
        const data = await api('/shop/owned');
        setOwnedSkins(new Set(data.owned?.skin || []));
      } catch { setOwnedSkins(new Set()); }
    })();
  }, []);

  const setSkin = useCallback(async (cardName, skinName) => {
    const base = isSampleMode ? sampleDecks[sampleActive] : decks[activeIdx];
    const deckId = base?.id;
    if (!deckId) return;
    const oldSkins = currentDeck?.skins || {};
    const newSkins = { ...oldSkins };
    if (skinName) newSkins[cardName] = skinName;
    else delete newSkins[cardName];

    if (!base.isSample) {
      const newDecks = [...decks];
      newDecks[activeIdx] = { ...newDecks[activeIdx], skins: newSkins };
      setDecks(newDecks);
      setUnsaved(prev => {
        const overlay = prev[deckId];
        if (!overlay) return prev;
        const n = { ...prev, [deckId]: { ...overlay } };
        delete n[deckId].skins;
        if (Object.keys(n[deckId]).length === 0) delete n[deckId];
        return n;
      });
      try {
        await api('/decks/' + deckId, { method: 'PUT', body: JSON.stringify({ skins: newSkins }) });
      } catch (e) { /* silent */ }
    } else {
      setUnsaved(prev => ({
        ...prev,
        [deckId]: { ...(prev[deckId] || {}), skins: newSkins }
      }));
    }
  }, [decks, activeIdx, sampleDecks, sampleActive, isSampleMode, currentDeck?.skins]);

  // Auto-clear skins for cards no longer in any section
  useEffect(() => {
    if (!currentDeck?.skins || Object.keys(currentDeck.skins).length === 0) return;
    const allCards = new Set([
      ...(currentDeck.mainDeck || []),
      ...(currentDeck.potionDeck || []),
      ...(currentDeck.sideDeck || []),
      ...(currentDeck.heroes || []).filter(h => h?.hero).map(h => h.hero),
    ]);
    for (const cardName of Object.keys(currentDeck.skins)) {
      if (!allCards.has(cardName)) setSkin(cardName, null);
    }
  }, [currentDeck?.mainDeck, currentDeck?.potionDeck, currentDeck?.sideDeck, currentDeck?.heroes]);

  // Left-click deck card → cover card + skin menu
  // Besessene Rarities einer Karte (Common immer; nicht besessene gar nicht erst) und die Rarity einer bestimmten Kopie im Deck.
  // `abil`: eine Starting Ability auf einem Heldenplatz (in der Academy ist dort Common immer frei).
  const ownedRarities = (name, abil) => currentDeck?.mode === 'drafted' ? ['common'] : rarOrder().filter(r => (r === 'common' && !kampagne) || ownCount(name, r, abil) > 0);
  const copyRarity = (pick) => {
    const R = currentDeck?.rarities;
    if (!R || !pick) return 'common';
    if (pick.sec === 'hero') return (R.heroes?.[pick.idx]?.[pick.field || 'hero']) || 'common';
    return R[pick.sec]?.[pick.idx] || 'common';
  };
  // Rarity EINER Kopie tauschen — nur gegen eine freie Kopie (Common immer frei).
  const setCopyRarity = (pick, rarity) => {
    if (!currentDeck || !pick || rarity === copyRarity(pick)) return;
    const abil = pick.sec === 'hero' && !!pick.field && pick.field !== 'hero';
    if (rarity !== 'common' || (kampagne && !abil)) {
      const used = rarUsedCounts(currentDeck, !!kampagne)[pick.name] || {};
      if ((used[rarity] || 0) >= ownCount(pick.name, rarity, abil)) return;
    }
    if (pick.sec === 'hero') {
      const hr = (currentDeck.rarities?.heroes || []).map(r => ({ ...r }));
      if (!hr[pick.idx]) return;
      hr[pick.idx][pick.field || 'hero'] = rarity;
      updateSections({ heroes: currentDeck.heroes }, { heroes: hr });
    } else {
      const arr = [...(currentDeck.rarities?.[pick.sec] || [])];
      arr[pick.idx] = rarity;
      updateSections({ [pick.sec]: currentDeck[SEC_NAMES[pick.sec]] }, { [pick.sec]: arr });
    }
    if (window.playSFX) window.playSFX('draw');
  };
  // Galerie: angezeigte Rarity einer Karte = die gewaehlte (galPref), solange davon eine Kopie frei ist, sonst die hoechste freie
  // (Common ist im Spiel immer frei). Genau diese Rarity bekommt die naechste hinzugefuegte Kopie (normalizeDeckRarities `prefs`).
  // Ist keine Kopie mehr frei (Academy), bleibt die gewaehlte bzw. hoechste besessene stehen.
  const galUsed = useMemo(() => currentDeck ? rarUsedCounts(currentDeck, !!kampagne) : {}, [currentDeck]);
  const galleryRarity = (name) => {
    if (currentDeck && (isCubeDeck(currentDeck) || currentDeck.mode === 'drafted')) return 'common';
    const opts = ownedRarities(name);
    if (!opts.length) return 'common';
    const u = galUsed[name] || {};
    const frei = (r) => ownCount(name, r) - (u[r] || 0) > 0;
    const p = galPref[name];
    if (p && opts.includes(p) && frei(p)) return p;
    for (let i = opts.length - 1; i >= 0; i--) if (frei(opts[i])) return opts[i];
    return (p && opts.includes(p)) ? p : opts[opts.length - 1];
  };
  // Rarity-Wahl in der Galerie: dauerhaft merken (Spiel: am Konto; Academy: im Spielstand, ueber ppAcadDeckApi).
  const chooseGalleryRarity = (name, rarity) => {
    const next = { ...galPrefRef.current, [name]: rarity };
    galPrefRef.current = next;
    setGalPref(next);
    if (window.playSFX) window.playSFX('ui_click');
    Promise.resolve().then(() => api('/collection/gallery-pref', { method: 'PUT', body: JSON.stringify({ card: name, rarity }) })).catch(() => {});
  };
  const showCoverMenu = useCallback((cardName, e, section, origIdx) => {
    if (!currentDeck) return;
    const isCover = currentDeck.coverCard === cardName;
    const hasSkins = SKINS_DB[cardName] && SKINS_DB[cardName].length > 0;
    const items = [
      isCover
        ? { label: 'Remove as cover card', icon: '✕', color: 'var(--danger)', action: () => setCoverCard('') }
        : { label: 'Make this the cover card', icon: '⭐', color: '#fad54a', action: () => setCoverCard(cardName) },
    ];
    if (hasSkins) {
      const availOpts = ownedSkins ? SKINS_DB[cardName].filter(s => ownedSkins.has(s)) : SKINS_DB[cardName].filter(s => !window.UNLOCKABLE_SKINS.has(s));
      if (availOpts.length > 0) {
        items.push({ label: 'Select skin', icon: '🎨', color: 'var(--accent)', action: () => setSkinGallery({ cardName, options: availOpts }) });
      }
    }
    // Remove from deck option
    if (section) {
      items.push({ label: 'Remove from deck', icon: '🗑', color: 'var(--danger)', action: () => removeFrom(cardName, section, origIdx) });
    }
    // Linksklick auf eine Deckkarte: hat der Spieler mehrere Rarities davon, oeffnet das Auswahlfenster (mit denselben Aktionen darunter).
    if (section && section !== 'cube' && !isCubeDeck(currentDeck) && ownedRarities(cardName).length > 1) {
      if (window.playSFX) window.playSFX('ui_prompt_open');
      setRarPick({ name: cardName, sec: section, idx: origIdx, field: 'hero', items });
      return;
    }
    if (window.playSFX) window.playSFX('ui_click');
    setCtxMenu({ x: e.clientX, y: e.clientY, items });
  }, [currentDeck, setCoverCard, removeFrom, collection]);

  // Left-click DB card → context menu
  const showAddMenu = useCallback((cardName, e) => {
    const card = CARDS_BY_NAME[cardName];
    if (!card || !currentDeck) return;
    const items = [];
    if (isCubeDeck(currentDeck)) {
      items.push({ label: 'Add to Cube', icon: '🧊', color: '#b3d8f9', disabled: !canAddCard(currentDeck, cardName, 'main'), action: () => addCardTo(cardName, 'main') });
      if (window.playSFX) window.playSFX('ui_click');
      setCtxMenu({ x: e.clientX, y: e.clientY, items });
      return;
    }
    if (card.cardType === 'Hero') {
      items.push({ label: 'Add to Heroes', icon: '👑', color: '#fad54a', disabled: !canAddCard(currentDeck, cardName, 'hero'), action: () => addCardTo(cardName, 'hero') });
      // Heroes are also legal in the Main Deck (Goff-style attach
      // mechanic) up to 4 copies. Always offer the option; canAddCard
      // disables it when the cap or 60-card limit is hit.
      items.push({ label: 'Add to Main Deck', icon: '📋', color: '#1ca9fd', disabled: !canAddCard(currentDeck, cardName, 'main'), action: () => addCardTo(cardName, 'main') });
      // Kerthwack: „your Potion Deck may contain any card" — auch Helden.
      if (potionDeckAccepts(currentDeck, card)) {
        items.push({ label: 'Add to Potion Deck', icon: '🧪', color: '#66ffa2', disabled: !canAddCard(currentDeck, cardName, 'potion'), action: () => addCardTo(cardName, 'potion') });
      }
    } else if (card.cardType === 'Potion') {
      items.push({ label: 'Add to Potion Deck', icon: '🧪', color: '#66ffa2', disabled: !canAddCard(currentDeck, cardName, 'potion'), action: () => addCardTo(cardName, 'potion') });
      if (hasNicolasHero(currentDeck) || window.spiceMainDeckAllowance(currentDeck, cardName) > 0) {
        items.push({ label: 'Add to Main Deck', icon: '📋', color: '#1ca9fd', disabled: !canAddCard(currentDeck, cardName, 'main'), action: () => addCardTo(cardName, 'main') });
      }
    } else {
      items.push({ label: 'Add to Main Deck', icon: '📋', color: '#1ca9fd', disabled: !canAddCard(currentDeck, cardName, 'main'), action: () => addCardTo(cardName, 'main') });
      // Starthelden mit Potion-Deck-Klausel (Chaos-Diamond, Pinta, …): ihre Karten duerfen ins Potion Deck; mit einer
      // Erlaubnis (Kerthwack) jede Karte. Ohne beides lehnt `potionDeckAccepts` jede Nicht-Potion ab.
      if (potionDeckAccepts(currentDeck, card)) {
        items.push({ label: 'Add to Potion Deck', icon: '🧪', color: '#66ffa2', disabled: !canAddCard(currentDeck, cardName, 'potion'), action: () => addCardTo(cardName, 'potion') });
      }
    }
    if (!kampagne) items.push({ label: 'Add to Side Deck', icon: '📦', color: '#7f7f7f', disabled: !canAddCard(currentDeck, cardName, 'side'), action: () => addCardTo(cardName, 'side') });
    // Mehrere besessene Rarities: dasselbe Fenster wie bei einer Deckkarte (alle Rarities samt Common, frei/besessen), die
    // Hinzufuege-Aktionen darunter. Die Wahl gilt dauerhaft fuer neue Kopien dieser Karte.
    if (ownedRarities(cardName).length > 1) {
      if (window.playSFX) window.playSFX('ui_prompt_open');
      setRarPick({ name: cardName, gallery: true, items });
      return;
    }
    if (window.playSFX) window.playSFX('ui_click');
    setCtxMenu({ x: e.clientX, y: e.clientY, items });
  }, [currentDeck, addCardTo, collection]);

  // Cross-section drop
  const handleDrop = useCallback((targetSection, dragData, mouseX, mouseY) => {
    if (!dragData || !dragData.cardName || !currentDeck) return;
    const { cardName, fromSection, fromIndex, targetSlot } = dragData;
    if (fromSection === targetSection && targetSection !== 'hero') return;

    // Determine positional index from mouse if available
    let posIdx = null;
    if (mouseX != null && mouseY != null && targetSection !== 'hero') {
      const dropTarget = findDropTarget(mouseX, mouseY, null, -1);
      if (dropTarget && dropTarget.section === targetSection) posIdx = dropTarget.idx;
    }

    // Gallery drop (no fromSection)
    if (!fromSection) {
      if (targetSection === 'hero') {
        addCardToHeroSlot(cardName, targetSlot != null ? targetSlot : null);
      } else if (posIdx != null) {
        addCardAt(cardName, targetSection, posIdx);
      } else {
        addCardTo(cardName, targetSection);
      }
      return;
    }

    // Hero→Hero swap/move
    if (fromSection === 'hero' && targetSection === 'hero') {
      if (targetSlot != null && fromIndex != null) {
        swapHeroes(fromIndex, targetSlot);
      }
      return;
    }

    // Atomic cross-section move
    const tempDeck = {
      mainDeck: [...(currentDeck.mainDeck || [])],
      heroes: (currentDeck.heroes || []).map(h => ({ ...h })),
      potionDeck: [...(currentDeck.potionDeck || [])],
      sideDeck: [...(currentDeck.sideDeck || [])],
    };
    // Rarities laufen parallel: die verschobene Kopie nimmt ihre Rarity mit (null = Gallerie-Drop → automatisch).
    const tempR = {
      main: [...(currentDeck.rarities?.main || [])],
      potion: [...(currentDeck.rarities?.potion || [])],
      side: [...(currentDeck.rarities?.side || [])],
      heroes: (currentDeck.rarities?.heroes || []).map(r => ({ ...r })),
    };
    let movedRar = null;
    const zonen = { main: 'mainDeck', potion: 'potionDeck', side: 'sideDeck' };
    if (zonen[fromSection]) {
      const arr = tempDeck[zonen[fromSection]];
      const idx = fromIndex != null ? fromIndex : arr.indexOf(cardName);
      if (idx >= 0) { arr.splice(idx, 1); movedRar = tempR[fromSection].splice(idx, 1)[0] || null; }
    }
    else if (fromSection === 'hero') {
      // Prefer the explicit drag-source index so multi-team duplicates
      // (Peter Röll) can be moved out of a specific slot rather than
      // findIndex always picking the leftmost copy.
      const s = (typeof fromIndex === 'number' && tempDeck.heroes[fromIndex]?.hero === cardName)
        ? fromIndex
        : tempDeck.heroes.findIndex(h => h && h.hero === cardName);
      if (s >= 0) {
        movedRar = (tempR.heroes[s] && tempR.heroes[s].hero) || null;
        tempDeck.heroes[s] = { hero: null, ability1: null, ability2: null };
        tempR.heroes[s] = { hero: 'common', ability1: 'common', ability2: 'common' };
      }
    }

    // Nicolas removal cleanup: move main deck Potions to potion deck
    if (fromSection === 'hero' && targetSection !== 'hero' && cardName === 'Nicolas, the Hidden Alchemist') {
      const m = nicolasAufraeumen(tempDeck.mainDeck, tempR.main, tempDeck.potionDeck, tempR.potion, true, tempDeck.heroes);
      tempDeck.mainDeck = m.main; tempR.main = m.mainR;
      tempDeck.potionDeck = m.potion; tempR.potion = m.potionR;
    }

    let ersetzterHeld = null;   // ein Hero aus Side Deck/Galerie auf einem besetzten Platz: der bisherige verlässt das Team
    if (targetSection === 'hero') {
      const card = CARDS_BY_NAME[cardName];
      const slot = targetSlot != null ? targetSlot : tempDeck.heroes.findIndex(h => !h || !h.hero);
      if (slot < 0 || slot > 2) return;
      ersetzterHeld = tempDeck.heroes[slot]?.hero || null;
      // Probe canAddCard against a deck where the target slot is empty,
      // so dropping on an occupied slot replaces the existing Hero
      // (subject to per-name copy limits and the rest of the deck
      // legality rules).
      const probeDeck = tempDeck.heroes[slot]?.hero
        ? { ...tempDeck, heroes: tempDeck.heroes.map((h, i) => i === slot ? { hero: null, ability1: null, ability2: null } : h) }
        : tempDeck;
      if (!canAddCard(probeDeck, cardName, 'hero')) return;
      tempDeck.heroes[slot] = { hero: cardName, ability1: card?.startingAbility1 || null, ability2: card?.startingAbility2 || null };
      // Die gezogene Kopie bleibt in ihrer Rarity; die Starting Abilities bekommen automatisch die hoechste freie.
      tempR.heroes[slot] = { hero: movedRar, ability1: null, ability2: null };
    } else {
      if (!canAddCard(tempDeck, cardName, targetSection)) return;
      const key = { main: 'mainDeck', potion: 'potionDeck', side: 'sideDeck' }[targetSection];
      if (posIdx != null) {
        // Adjust index: if we removed from same array earlier, shift down
        let adj = posIdx;
        if (fromSection === targetSection && fromIndex != null && fromIndex < posIdx) adj--;
        const at = Math.min(adj, tempDeck[key].length);
        tempDeck[key].splice(at, 0, cardName);
        tempR[targetSection].splice(Math.min(at, tempR[targetSection].length), 0, movedRar);
      } else {
        tempDeck[key].push(cardName);
        tempR[targetSection].push(movedRar);
      }
    }

    // Verlaesst ein Held per Drag den Team-Slot (Cecilia) oder eine Karte
    // das Main Deck (The Sacred Blade/Jewel/Mirror, Secret Spices), kann
    // damit eine Deckbauklausel wegfallen. Derselbe Abgleich wie in
    // `removeFrom`; bei einem regelkonformen Deck ist er wirkungslos,
    // deshalb bedingungslos — nur Cube und gedraftete Decks bleiben aussen
    // vor (dort gilt keine Kopiengrenze).
    if (ersetzterHeld === 'Nicolas, the Hidden Alchemist') {
      const m = nicolasAufraeumen(tempDeck.mainDeck, tempR.main, tempDeck.potionDeck, tempR.potion, true, tempDeck.heroes);
      tempDeck.mainDeck = m.main; tempR.main = m.mainR;
      tempDeck.potionDeck = m.potion; tempR.potion = m.potionR;
    }
    const etwasGing = (fromSection && fromSection !== targetSection) || !!ersetzterHeld;
    let kappung = null;
    if (etwasGing && !isCubeDeck(currentDeck) && currentDeck.mode !== 'drafted') {
      const getrimmt = trimOverLimitCopies(tempDeck);
      const veraendert = getrimmt.mainDeck.length !== tempDeck.mainDeck.length
        || getrimmt.potionDeck.length !== tempDeck.potionDeck.length
        || getrimmt.sideDeck.length !== tempDeck.sideDeck.length;
      if (veraendert) {
        kappung = getrimmt;
        tempR.main = alignRarList(tempDeck.mainDeck, tempR.main, getrimmt.mainDeck);
        tempR.potion = alignRarList(tempDeck.potionDeck, tempR.potion, getrimmt.potionDeck);
        tempR.side = alignRarList(tempDeck.sideDeck, tempR.side, getrimmt.sideDeck);
        tempDeck.mainDeck = getrimmt.mainDeck;
        tempDeck.potionDeck = getrimmt.potionDeck;
        tempDeck.sideDeck = getrimmt.sideDeck;
      }
    }

    const changes = {};
    const nicolasCleanup = (fromSection === 'hero' && targetSection !== 'hero' && cardName === 'Nicolas, the Hidden Alchemist') || ersetzterHeld === 'Nicolas, the Hidden Alchemist';
    if (fromSection === 'main' || targetSection === 'main' || nicolasCleanup || kappung) changes.main = tempDeck.mainDeck;
    if (fromSection === 'heroes' || targetSection === 'heroes' || fromSection === 'hero' || targetSection === 'hero') changes.heroes = tempDeck.heroes;
    if (fromSection === 'potion' || targetSection === 'potion' || nicolasCleanup || kappung) changes.potion = tempDeck.potionDeck;
    if (fromSection === 'side' || targetSection === 'side' || kappung) changes.side = tempDeck.sideDeck;
    updateSections(changes, Object.fromEntries(Object.keys(changes).map(k => [k, tempR[k]])));
  }, [currentDeck, addCardTo, addCardAt, updateSections]);

  // Per-section sort/shuffle/empty
  const sortSec = (sec) => {
    if (!currentDeck) return;
    if (sec === 'main') setHandHighlight(false);
    const keyMap = { main: 'mainDeck', potion: 'potionDeck', side: 'sideDeck' };
    if (keyMap[sec]) updateSections({ [sec]: sortDeckCards(currentDeck[keyMap[sec]] || []) });   // stabil → Rarities folgen ihrer Kopie (alignRarList)
  };
  const shuffleMain = () => {
    if (!currentDeck) return;
    // Mischen ueber die Positionen, damit jede Kopie ihre Rarity mitnimmt.
    const names = currentDeck.mainDeck || [], rars = currentDeck.rarities?.main || [];
    const order = shuffleArray(names.map((_, i) => i));
    updateSections({ main: order.map(i => names[i]) }, { main: order.map(i => rars[i] || null) });
    setHandHighlight(true);
  };
  const emptySec = (sec) => {
    if (!currentDeck) return;
    const emptyVals = { main: [], heroes: [{hero:null,ability1:null,ability2:null},{hero:null,ability1:null,ability2:null},{hero:null,ability1:null,ability2:null}], potion: [], side: [] };
    updateSections({ [sec]: emptyVals[sec] });
  };

  // Section header builder
  const SecHeader = ({ sec, color, icon, label, count, max, extra, note }) => (
    <div className="deck-section-header" style={{ color }}>
      {icon} {label} ({count}/{max}){note && <span style={{ fontSize: 9, fontWeight: 400, color: 'var(--text2)', marginLeft: 4 }}>{note}</span>}
      <div style={{ flex: 1 }} />
      <TipBtn tip="Undo" className="btn" style={{ padding: '2px 6px', fontSize: 9, minWidth: 0 }} onClick={() => undoSection(sec)} disabled={!canUndoSec(sec)}>◀</TipBtn>
      <TipBtn tip="Redo" className="btn" style={{ padding: '2px 6px', fontSize: 9, minWidth: 0 }} onClick={() => redoSection(sec)} disabled={!canRedoSec(sec)}>▶</TipBtn>
      <TipBtn tip="Empty this section" className="btn" style={{ padding: '2px 6px', fontSize: 8, minWidth: 0 }} onClick={() => emptySec(sec)}>🗑</TipBtn>
      {extra}
    </div>
  );

  const isCube = isCubeDeck(currentDeck);

  // Academy: der Kartenvorrat ist Rowans Sammlung (in der Reihenfolge der Kartendatenbank; Besessenes ausserhalb von
  // AVAILABLE_CARDS haengt hinten an). Im Spiel die ganze Datenbank.
  const vorrat = useMemo(() => {
    if (!kampagne) return AVAILABLE_CARDS;
    const da = new Set();
    const out = AVAILABLE_CARDS.filter(c => { if (ppAcadOwnedTotal(kampOwned, c.name) > 0) { da.add(c.name); return true; } return false; });
    for (const n of Object.keys(kampOwned).sort()) if (!da.has(n) && CARDS_BY_NAME[n] && ppAcadOwnedTotal(kampOwned, n) > 0) out.push(CARDS_BY_NAME[n]);
    return out;
  }, []);

  // Filter cards
  // ★ v1166: ERST alle uebrigen Filter (`basisCards`), DANN die
  // Doppelschulen-Option. Nur so laesst sich sagen, ob die Option in
  // dieser Auswahl ueberhaupt etwas bedeutet — sie darf sich nicht
  // selbst beurteilen.
  const basisCards = useMemo(() => {
    let result = vorrat;
    // Cubes accept any card except non-Performance Abilities (Performance
    // is the only Ability that's draftable; the rest are tied to specific
    // Heroes and meaningless in a draft pool).
    if (isCube) result = result.filter(c => c.cardType !== 'Ability' || c.name === 'Performance');
    const f = filters;
    if (f.name) result = result.filter(c => window.namePasst(c.name, f.name));
    if (f.effect) result = result.filter(c => window.effektTextPasst(c, f.effect));   // jedes Wort, beliebige Reihenfolge
    if (f.cardType) result = result.filter(c => c.cardType === f.cardType);
    if (f.subtype) result = result.filter(c => c.subtype === f.subtype);
    if (f.archetype) result = result.filter(c => c.archetype === f.archetype || c.archetype2 === f.archetype);   // zweiter Archetyp (Dragsparov: Chess + Dream Landers)
    // v1443: beide Wahlen zusammen, Zone egal, doppelt gewaehlt = doppelt noetig.
    if (f.sa1 || f.sa2) result = result.filter(c => matchesStartingAbilities(c, f.sa1, f.sa2));
    if (f.ss1) result = result.filter(c => c.spellSchool1 === f.ss1 || c.spellSchool2 === f.ss1);
    if (f.ss2) result = result.filter(c => c.spellSchool1 === f.ss2 || c.spellSchool2 === f.ss2);
    if (f.level !== '') result = result.filter(c => c.level != null && c.level === parseInt(f.level));
    if (f.cost !== '') result = result.filter(c => c.cost != null && c.cost === parseInt(f.cost));
    if (f.hp !== '') result = result.filter(c => c.hp != null && c.hp === parseInt(f.hp));
    if (f.atk !== '') result = result.filter(c => c.atk != null && c.atk === parseInt(f.atk));
    return result;
  }, [filters, isCube]);

  const doppelMoeglich = useMemo(() => window.doppelFilterMoeglich(basisCards), [basisCards]);
  const filteredCards = useMemo(
    () => window.doppelFilterAnwenden(basisCards, filters.doubles), [basisCards, filters.doubles]);

  // Collapsing the filter panel frees vertical room, so show more cards per page.
  // v837 (Als Vorgabe 8.9.): die Seitengroesse ist ein Vielfaches der
  // tatsaechlichen Spaltenzahl des Rasters (style.css schaltet je nach
  // Breite auf 4/3/2 Spalten), damit die letzte Zeile jeder Seite voll
  // ist — bei 3 Spalten 21/39 statt 20/40.
  const gridRef = useRef(null);
  const [gridCols, setGridCols] = useState(4);
  useLayoutEffect(() => {
    const messen = () => {
      const el = gridRef.current;
      if (!el) return;
      const n = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;
      if (n > 0) setGridCols(prev => (prev === n ? prev : n));
    };
    messen();
    window.addEventListener('resize', messen);
    return () => window.removeEventListener('resize', messen);
  }, [filtersCollapsed]);
  const pageBasis = filtersCollapsed ? 40 : 20;
  const pageSize = Math.max(gridCols, Math.round(pageBasis / gridCols) * gridCols);
  const pageCount = Math.ceil(filteredCards.length / pageSize);
  const pageCards = filteredCards.slice(cardPage * pageSize, (cardPage + 1) * pageSize);
  // ★ 4.9. (Als Befund): aendert sich die Galerie unter dem ruhenden Cursor
  // (Suche/Filter/Seite), soll der Tooltip der Karte gelten, die JETZT
  // dort liegt — oder verschwinden, wenn dort keine mehr ist. CardMini
  // haelt seinen Hover selbst; wir reichen dem Element unter dem Cursor
  // ein synthetisches mouseover (React-onMouseEnter) und dem vorherigen
  // ein mouseout.
  const lastMouseRef = useRef({ x: -1, y: -1 });
  const lastHoverElRef = useRef(null);
  useEffect(() => {
    const onMove = (e) => { lastMouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);
  useEffect(() => {
    const { x, y } = lastMouseRef.current;
    if (x < 0) return;
    const raf = requestAnimationFrame(() => {
      const under = document.elementFromPoint(x, y);
      const el = under ? under.closest('[data-card-mini][data-in-gallery]') : null;
      const prev = lastHoverElRef.current;
      if (prev && prev !== el && prev.isConnected) {
        prev.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }));
      }
      if (el && el !== prev) {
        el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: document.body }));
      }
      lastHoverElRef.current = el;
    });
    return () => cancelAnimationFrame(raf);
  }, [pageCards.map(c => c.name).join('|')]);
  useEffect(() => setCardPage(0), [filters, filtersCollapsed]);

  const validation = currentDeck ? isDeckLegal(currentDeck) : { legal: false, reasons: [] };
  const hasUnsaved = currentDeck && unsaved[currentDeck.id];
  // Profil → Skins: der gewählte Skin je Held ersetzt die Karte; ein Deck-Skin hat Vorrang.
  const viewSkins = window.ppSkinRanksSet({ ...((!kampagne && user?.heroSkins) || {}), ...(currentDeck?.skins || {}) }, skinDupes);   // + Rang-Rahmen (`?rahmen=N`) der Skins
  escStateRef.current = { showLeaveConfirm, rarPick, skinGallery, ctxMenu, renaming, hasUnsaved, isSampleMode, deckDropdownOpen };
  const heroes = currentDeck?.heroes || [{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null },{ hero:null,ability1:null,ability2:null }];
  // ★ v992: Wie viele Helden verlangt diese Aufstellung? Mit
  // „Zhigao, the Heavenly Emperor" sind es ZWEI statt drei
  // (`requiredHeroCount` in app-shared.jsx — eine Quelle fuer
  // Editor und Legalitaetspruefung).
  const heroSoll = (window.requiredHeroCount ? window.requiredHeroCount(currentDeck) : 3);
  // ★ v993 (Als Praezisierung 12.9.): Die gesperrten Plaetze haengen an
  // der KAPAZITAET, nicht daran, ob schon jemand dasteht. Zhigao allein
  // im Team heisst bereits „-1 Platz" — der wird sofort durchgekreuzt,
  // damit man sieht, dass nur noch EIN Mitstreiter passt.
  // Gesperrt werden die HINTEREN freien Plaetze.
  const gesperrteHeldenPlaetze = (() => {
    const raus = new Set();
    let offen = Math.max(0, heroes.length - heroSoll);
    for (let i = heroes.length - 1; i >= 0 && offen > 0; i--) {
      if (heroes[i] && heroes[i].hero) continue;      // besetzt bleibt besetzt
      raus.add(i);
      offen--;
    }
    return raus;
  })();

  const importFileRef = useRef(null);

  // ── Deck drag & drop (mouse-based) ──
  const [deckDrag, setDeckDrag] = useState(null); // { section, fromIdx, cardName, card, mouseX, mouseY }
  const [galleryDragOver, setGalleryDragOver] = useState(null); // { section, mouseX, mouseY } for HTML5 drag preview

  const onGalleryDragPos = useCallback((section, mx, my) => {
    if (!section) { setGalleryDragOver(null); return; }
    setGalleryDragOver({ section, mouseX: mx, mouseY: my });
  }, []);

  const onDeckCardMouseDown = useCallback((e, section, fromIdx, cardName) => {
    if (e.type === 'mousedown' && e.button !== 0) return;
    if (e.cancelable) e.preventDefault();
    const _startPt = window.getPointerXY(e);
    const startX = _startPt.x, startY = _startPt.y;
    let dragging = false;

    window.addDragListeners(
      (mx, my) => {
        if (!dragging) {
          if (Math.abs(mx - startX) + Math.abs(my - startY) < 5) return;
          dragging = true;
          clearTimeout(window._longPressTimer);
          window.deckDragState = { section, fromIdx, cardName };
        }
        const rar = section === 'hero' ? currentDeck?.rarities?.heroes?.[fromIdx]?.hero : currentDeck?.rarities?.[section]?.[fromIdx];
        setDeckDrag({ section, fromIdx, cardName, card: cardWithRarity(cardName, rar), mouseX: mx, mouseY: my });
      },
      (mx, my) => {
        if (!dragging) {
          setDeckDrag(null); window.deckDragState = null;
          // On touch, preventDefault on touchstart suppresses the browser click.
          // Emulate it so CardMini onClick (cover menu, etc.) still works.
          if (window._isTouchDevice) {
            const el = document.elementFromPoint(mx, my);
            if (el) el.click();
          }
          return;
        }

        // Find which section body the pointer is over
        const dropTarget = findDropTarget(mx, my, section, fromIdx);
        if (dropTarget) {
          if (dropTarget.section === section && section !== 'hero') {
            // Same section reorder
            reorderInSection(section, fromIdx, dropTarget.idx);
          } else if (dropTarget.section === 'hero' && section === 'hero') {
            // Hero→Hero: swap slots
            swapHeroes(fromIdx, dropTarget.idx);
          } else if (dropTarget.section === 'hero') {
            // Other→Hero: move to specific slot
            handleDrop('hero', { cardName, fromSection: section, fromIndex: fromIdx, targetSlot: dropTarget.idx });
          } else {
            // Cross-section move with position
            handleDrop(dropTarget.section, { cardName, fromSection: section, fromIndex: fromIdx }, mx, my);
          }
        } else {
          // Dropped outside any section — remove from deck
          removeFrom(cardName, section, fromIdx);
        }
        setDeckDrag(null);
        window.deckDragState = null;
      }
    );
  }, [currentDeck, reorderInSection, swapHeroes, handleDrop, removeFrom]);

  // ── Galerie per Finger ziehen (v837, Als Vorgabe 8.9.) ──────────────
  // Die Galeriekarten haengen am HTML5-Drag (`dragData`), das auf Touch
  // nicht feuert. Hier dasselbe Muster wie beim Puzzle-Creator und den
  // Deck-Abschnitten (`onDeckCardMouseDown`): eigene Fensterlistener,
  // Schwelle 12 px, dann schwebende Karte, Luecke im Zielabschnitt
  // (`galleryDragOver`), Ablage ueber `handleDrop` wie beim Mausdrag.
  //
  // Abgrenzung zum SCROLLEN der Galerie: die Karten tragen
  // `touch-action: pan-y` (style.css). Zieht der Finger senkrecht,
  // scrollt der Browser selbst und meldet die `touchmove`-Ereignisse als
  // nicht abbrechbar — dann bleibt es beim Scrollen. Zieht er waagerecht
  // (Richtung Deck), ist das Ereignis abbrechbar und wird zum Ziehen.
  // Ruhig gehalten bleibt der Langdruck (Tooltip), der beim Ziehen
  // abgebrochen wird.
  const [galleryTouchDrag, setGalleryTouchDrag] = useState(null); // { card, mouseX, mouseY }
  const startGalleryTouchDrag = useCallback((card, e) => {
    if (!e.touches || !e.touches[0]) return;
    const t0 = e.touches[0];
    const startX = t0.clientX, startY = t0.clientY;
    let dragging = false;
    const onMove = (ev) => {
      const t = ev.touches && ev.touches[0];
      if (!t) return;
      if (!dragging) {
        if (Math.abs(t.clientX - startX) < 12 && Math.abs(t.clientY - startY) < 12) return;
        if (!ev.cancelable) { cleanup(); return; } // der Browser scrollt bereits
        dragging = true;
        clearTimeout(window._longPressTimer);
        window._longPressFired = false;
        if (window.setTapTooltip) window.setTapTooltip(null);
        window.deckDragState = { section: 'gallery', fromIdx: -1, cardName: card.name };
      }
      ev.preventDefault();
      setGalleryTouchDrag({ card, mouseX: t.clientX, mouseY: t.clientY });
      const dt = findDropTarget(t.clientX, t.clientY, null, -1);
      onGalleryDragPos(dt ? dt.section : null, t.clientX, t.clientY);
    };
    const onEnd = (ev) => {
      cleanup();
      if (!dragging) return;
      const t = ev.changedTouches && ev.changedTouches[0];
      setGalleryTouchDrag(null);
      onGalleryDragPos(null);
      window.deckDragState = null;
      if (!t) return;
      const dt = findDropTarget(t.clientX, t.clientY, null, -1);
      if (dt) {
        handleDrop(dt.section, dt.section === 'hero'
          ? { cardName: card.name, targetSlot: dt.idx }
          : { cardName: card.name }, t.clientX, t.clientY);
      }
    };
    function cleanup() {
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    }
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
  }, [handleDrop, onGalleryDragPos]);

  const findDropTarget = (mouseX, mouseY, fromSection, fromIdx) => {
    // Check hero slots first
    const heroSlots = document.querySelectorAll('[data-hero-slot]');
    for (const slotEl of heroSlots) {
      const rect = slotEl.getBoundingClientRect();
      if (mouseX >= rect.left && mouseX <= rect.right && mouseY >= rect.top && mouseY <= rect.bottom) {
        return { section: 'hero', idx: parseInt(slotEl.dataset.heroSlot, 10) };
      }
    }
    // Check each section body for the drop target
    const sections = document.querySelectorAll('[data-deck-section]');
    for (const secEl of sections) {
      const rect = secEl.getBoundingClientRect();
      if (mouseX >= rect.left && mouseX <= rect.right && mouseY >= rect.top && mouseY <= rect.bottom) {
        const targetSection = secEl.dataset.deckSection;
        if (targetSection === 'hero') continue; // Handled above by individual hero slots
        const allSlots = secEl.querySelectorAll('.deck-drag-slot');
        // Build list of visible (non-dragging) slots for hit detection,
        // tracking their original indices so the returned idx matches the
        // deck array with the drag source removed (same as original behavior).
        const slots = [];
        for (let i = 0; i < allSlots.length; i++) {
          if (allSlots[i].classList.contains('deck-dragging')) continue;
          slots.push(allSlots[i]);
        }
        let targetIdx = slots.length;
        for (let i = 0; i < slots.length; i++) {
          const sr = slots[i].getBoundingClientRect();
          if (mouseX < sr.left + sr.width / 2 && mouseY < sr.bottom) { targetIdx = i; break; }
          if (mouseY < sr.top) { targetIdx = i; break; }
        }
        return { section: targetSection, idx: targetIdx };
      }
    }
    return null;
  };

  // Cube Draft display: stack copies into a single slot with a count
  // badge instead of one slot per card. Visible-slot count =
  // uniqueStacks + (CUBE_SIZE - totalCards), so each duplicate copy
  // beyond the first consumes one trailing free slot.
  const buildCubeDisplay = (cards) => {
    const stacks = [];
    const seen = new Map();
    for (let i = 0; i < cards.length; i++) {
      const name = cards[i];
      const existing = seen.get(name);
      if (existing != null) {
        stacks[existing].count++;
      } else {
        seen.set(name, stacks.length);
        stacks.push({ card: name, origIdx: i, count: 1, isStack: true, isGap: false, isEmpty: false });
      }
    }
    const total = cards.length;
    const empties = Math.max(0, CUBE_SIZE - total);
    for (let i = 0; i < empties; i++) {
      stacks.push({ card: null, origIdx: -1, count: 0, isStack: false, isGap: false, isEmpty: true });
    }
    return stacks;
  };

  // Compute display array for a section — always returns exactly `capacity` items
  const SECTION_CAP = { main: 60, potion: 15, side: 15 };
  const padToCapacity = (items, capacity) => {
    while (items.length < capacity) items.push({ card: null, origIdx: -1, isGap: false, isEmpty: true });
    return items.slice(0, capacity);
  };
  const buildDeckDisplay = (section, cards) => {
    const cap = section === 'main' ? Math.max(60, (window.mainDeckMax ? window.mainDeckMax(currentDeck) : 60)) : (SECTION_CAP[section] || 60);
    const baseItems = () => padToCapacity(
      cards.map((c, i) => ({ card: c, origIdx: i, isGap: false, isEmpty: false })), cap
    );

    // Gallery HTML5 drag — show gap without removing any card
    if (galleryDragOver && !deckDrag) {
      if (galleryDragOver.section !== section) return baseItems();
      const dropTarget = findDropTarget(galleryDragOver.mouseX, galleryDragOver.mouseY, null, -1);
      const filled = cards.map((c, i) => ({ card: c, origIdx: i, isGap: false, isEmpty: false }));
      if (dropTarget && dropTarget.section === section) {
        filled.splice(Math.min(dropTarget.idx, filled.length), 0, { card: null, origIdx: -1, isGap: true, isEmpty: false });
      }
      return padToCapacity(filled, cap);
    }

    if (!deckDrag) return baseItems();

    // Source section — keep dragged card in DOM (for touch tracking) but insert gap at cursor
    if (deckDrag.section === section) {
      const dropTarget = findDropTarget(deckDrag.mouseX, deckDrag.mouseY, deckDrag.section, deckDrag.fromIdx);
      const filled = [];
      for (let i = 0; i < cards.length; i++) {
        filled.push({ card: cards[i], origIdx: i, isGap: false, isEmpty: false });
      }
      if (dropTarget && dropTarget.section === section) {
        // findDropTarget returns indices that skip the drag source, but filled
        // still contains it — adjust insertion point past the drag source
        let insertAt = dropTarget.idx;
        if (insertAt >= deckDrag.fromIdx) insertAt++;
        insertAt = Math.min(insertAt, filled.length);
        filled.splice(insertAt, 0, { card: null, origIdx: -1, isGap: true, isEmpty: false });
      }
      return padToCapacity(filled, cap);
    }

    // Target section (cross-section drag) — show gap without removing any card
    const dropTarget = findDropTarget(deckDrag.mouseX, deckDrag.mouseY, null, -1);
    if (dropTarget && dropTarget.section === section) {
      const filled = cards.map((c, i) => ({ card: c, origIdx: i, isGap: false, isEmpty: false }));
      filled.splice(Math.min(dropTarget.idx, filled.length), 0, { card: null, origIdx: -1, isGap: true, isEmpty: false });
      return padToCapacity(filled, cap);
    }

    return baseItems();
  };

  // ── Export deck to .txt ──
  const exportDeck = () => {
    if (!currentDeck) return;
    const lines = ['=== PIXEL PARTIES DECK ===', 'Name: ' + (currentDeck.name || 'Unnamed')];
    // Persist the chosen cover card so structure decks can display it in
    // the shop catalog and anywhere else a deck thumbnail is shown.
    if (currentDeck.coverCard) lines.push('Cover: ' + currentDeck.coverCard);
    lines.push('');

    // Heroes
    lines.push('== HEROES ==');
    (currentDeck.heroes || []).forEach(h => {
      lines.push(h && h.hero ? h.hero : '(empty)');
    });
    lines.push('');

    // Helper: group card names into "Nx Name" lines
    const groupCards = (arr) => {
      const counts = {};
      (arr || []).forEach(n => { counts[n] = (counts[n] || 0) + 1; });
      return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0])).map(([name, cnt]) => cnt + 'x ' + name);
    };

    lines.push('== MAIN DECK ==');
    groupCards(currentDeck.mainDeck).forEach(l => lines.push(l));
    lines.push('');

    lines.push('== POTION DECK ==');
    groupCards(currentDeck.potionDeck).forEach(l => lines.push(l));
    lines.push('');

    lines.push('== SIDE DECK ==');
    groupCards(currentDeck.sideDeck).forEach(l => lines.push(l));

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (currentDeck.name || 'deck').replace(/[^a-zA-Z0-9_\- ]/g, '') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
    notify('Deck exported!', 'success');
  };

  // ── Import deck from .txt ──
  const importDeck = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Reset input so the same file can be re-imported
    e.target.value = '';

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/);

      // Validate header
      if (!lines[0] || !lines[0].includes('PIXEL PARTIES DECK')) {
        notify('Invalid deck file — missing header', 'error');
        return;
      }

      let section = null;
      const heroNames = [];
      const mainCards = [];
      const potionCards = [];
      const sideCards = [];
      const errors = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Section headers
        if (line === '== HEROES ==') { section = 'heroes'; continue; }
        if (line === '== MAIN DECK ==') { section = 'main'; continue; }
        if (line === '== POTION DECK ==') { section = 'potion'; continue; }
        if (line === '== SIDE DECK ==') { section = 'side'; continue; }
        if (line.startsWith('Name:') || line.startsWith('===')) continue;

        if (section === 'heroes') {
          if (line === '(empty)') { heroNames.push(null); }
          else if (CARDS_BY_NAME[line]) { heroNames.push(line); }
          else { errors.push('Unknown hero: ' + line); }
        } else if (section === 'main' || section === 'potion' || section === 'side') {
          const m = line.match(/^(\d+)x\s+(.+)$/);
          if (!m) { errors.push('Bad line: ' + line); continue; }
          const count = parseInt(m[1], 10);
          const name = m[2].trim();
          if (!CARDS_BY_NAME[name]) { errors.push('Unknown card: ' + name); continue; }
          const arr = section === 'main' ? mainCards : section === 'potion' ? potionCards : sideCards;
          for (let j = 0; j < count; j++) arr.push(name);
        }
      }

      if (errors.length > 0) {
        notify(errors.length + ' error(s): ' + errors.slice(0, 3).join('; ') + (errors.length > 3 ? '...' : ''), 'error');
        return;
      }

      // Build heroes array with auto-filled abilities
      const importedHeroes = [0, 1, 2].map(i => {
        const name = heroNames[i] || null;
        if (!name) return { hero: null, ability1: null, ability2: null };
        const card = CARDS_BY_NAME[name];
        return { hero: name, ability1: card?.startingAbility1 || null, ability2: card?.startingAbility2 || null };
      });

      // Unfertige Decks sind erlaubt, Karten, die der Deckbau nicht zuließe, nicht: nichts übernehmen und sagen, woran es liegt.
      if (heroNames.filter(Boolean).length > 3) { notify('Import refused: this file lists more than 3 Heroes', 'error'); return; }
      const verboten = window.deckImportProblems({ mode: currentDeck && currentDeck.mode, heroes: importedHeroes, mainDeck: mainCards, potionDeck: potionCards, sideDeck: sideCards });
      if (verboten.length > 0) {
        notify('Import refused: ' + verboten.slice(0, 3).join('; ') + (verboten.length > 3 ? ' (+' + (verboten.length - 3) + ' more)' : ''), 'error');
        return;
      }

      // Die Textdatei kennt keine Rarities: jede Kopie bekommt die hoechste freigeschaltete freie (Besitz-Normalisierung wie beim Hinzufuegen).
      const importR = normalizeDeckRarities({
        mode: currentDeck && currentDeck.mode, heroes: importedHeroes, mainDeck: mainCards, potionDeck: potionCards, sideDeck: sideCards,
        rarities: {
          main: mainCards.map(() => null), potion: potionCards.map(() => null), side: sideCards.map(() => null),
          heroes: importedHeroes.map(() => ({ hero: null, ability1: null, ability2: null })),
        },
      }, collection || {}, true).rarities;
      // Apply all sections at once
      updateSections({
        heroes: importedHeroes,
        main: mainCards,
        potion: potionCards,
        side: sideCards
      }, importR);

      // Auto-save imported deck (only for user decks, not sample decks)
      const deckToSave = isSampleMode ? null : decks[activeIdx];
      if (deckToSave) {
        try {
          const data = await api('/decks/' + deckToSave.id, {
            method: 'PUT',
            body: JSON.stringify({ name: deckToSave.name, mainDeck: mainCards, heroes: importedHeroes, potionDeck: potionCards, sideDeck: sideCards, rarities: importR, isDefault: deckToSave.isDefault, coverCard: deckToSave.coverCard || '', skins: deckToSave.skins || {} })
          });
          const newDecks = [...decks]; newDecks[activeIdx] = data.deck; setDecks(newDecks);
          setUnsaved(prev => { const n = { ...prev }; delete n[deckToSave.id]; return n; });
          delete shRef.current[deckToSave.id];
          setHistoryTick(t => t + 1);
        } catch (e) { /* silent — local state already updated */ }
      }

      notify('Deck imported' + (deckToSave ? ' & saved' : '') + '! (' + mainCards.length + ' main, ' + potionCards.length + ' potions, ' + sideCards.length + ' side)', 'success');
    };
    reader.readAsText(file);
  };

  if (!loaded) return <div className="screen-center"><div className="pixel-font" style={{ color: 'var(--accent)', animation: 'pulse 1.5s infinite' }}>Loading decks...</div></div>;

  return (
    <div className="screen-full">
      {/* ── TOP BAR ── */}
      <div className="top-bar">
        {/* ★ v1463: Standardknopf wie „← BACK" auf allen anderen Bildschirmen
            (vorher 9 px Schrift und 24 px hoch, siehe style.css
            „KOPFZEILEN-KNOEPFE"). */}
        <button className="btn" onClick={() => hasUnsaved && !isSampleMode ? setShowLeaveConfirm(true) : setScreen('menu')}>{kampagne ? '← BACK' : '← MENU'}</button>
        <h2 className="orbit-font" style={{ fontSize: 22, fontWeight: 800, color: 'var(--player-color)' }}>{kampagne ? 'ACADEMY DECKS' : 'DECK BUILDER'}</h2>
        {currentDeck && (
          /* Deck name + legality, left-aligned to sit directly above the
             center deck panel (left panel 170 + 1px border + 12px padding). */
          <div style={{ position: 'absolute', left: 183, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            {renaming ? (
              <>
                <input className="input" data-pp-tastatur="an" value={renameVal} onChange={e => setRenameVal(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') finishRename(); }} autoFocus style={{ width: 200 }} />
                <button className="btn" onClick={finishRename}>OK</button>
              </>
            ) : (
              <>
                <span className="orbit-font" style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentDeck.name}{hasUnsaved ? ' *' : ''}</span>
                <button style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 12 }}
                  onClick={() => { setRenameVal(currentDeck?.name || ''); setRenaming(true); }}>✏️</button>
                {validation.legal
                  ? <span className="badge" style={{ background: 'rgba(76,235,112,.12)', color: 'var(--success)' }}>LEGAL</span>
                  : <span className="badge" style={{ background: 'rgba(252,28,95,.12)', color: 'var(--danger)' }} title={validation.reasons.join(' · ')}>ILLEGAL</span>}
              </>
            )}
          </div>
        )}
        <div style={{ flex: 1 }} />
        <VolumeControl />
      </div>

      <div className="db-content" style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* ── LEFT: DECK DROPDOWN + ACTIONS ── */}
        <div ref={leftPanelRef} className="db-panel-left" style={{ width: 170, background: 'var(--bg2)', borderRight: '1px solid var(--bg4)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'relative' }}>
          {/* Dropdown toggle showing the current deck */}
          <div role="button" className="deck-dropdown-toggle" onClick={() => setDeckDropdownOpen(o => !o)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', cursor: 'pointer', borderBottom: '1px solid var(--bg4)', background: 'var(--bg3)', flexShrink: 0 }}>
            <span className="orbit-font" style={{ flex: 1, fontSize: 11, fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentDeck ? currentDeck.name : (kampagne ? 'ACADEMY DECKS' : 'YOUR DECKS')}{hasUnsaved ? ' *' : ''}
            </span>
            <span style={{ fontSize: 10, color: 'var(--accent)' }}>{deckDropdownOpen ? '▲' : '▼'}</span>
          </div>

          {/* Region below the toggle — action buttons + New Deck/Cube, covered by the deck list when the dropdown is open */}
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {/* Action buttons (formerly the top row) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 8 }}>
              <button className="btn" style={{ padding: '6px 8px', fontSize: 10, width: '100%' }}
                disabled={!hasUnsaved || isSampleMode}
                onClick={() => { if (!currentDeck) return; const id = currentDeck.id; setUnsaved(prev => { const n = { ...prev }; delete n[id]; return n; }); delete shRef.current[id]; setHistoryTick(t => t + 1); }}>
                ↩ RESET</button>
              <button className={'btn' + (hasUnsaved && !isSampleMode ? ' btn-flash-save' : '')} style={{ padding: '6px 8px', fontSize: 10, width: '100%' }} onClick={saveCurrent} disabled={!hasUnsaved || isSampleMode}
                title={isSampleMode ? 'Cannot save sample decks — use Save As or Rename' : ''}>💾 SAVE</button>
              <button className="btn" style={{ padding: '6px 8px', fontSize: 10, width: '100%', borderColor: 'var(--player-color)', color: 'var(--player-color)', background: 'color-mix(in srgb, var(--player-color) 8%, transparent)' }} onClick={saveAs}>SAVE AS</button>
              <button className="btn btn-danger" style={{ padding: '6px 8px', fontSize: 10, width: '100%' }} onClick={deleteDeck} disabled={decks.length <= 1 || isSampleMode}>🗑 DELETE</button>
              <button className="btn btn-success" style={{ padding: '6px 8px', fontSize: 10, width: '100%' }} onClick={setDefault}
                disabled={!validation.legal || currentDeck?.isDefault || isCube}
                title={isCube ? 'Cubes cannot be used as a default play deck' : !validation.legal ? validation.reasons.join(', ') : kampagne ? (currentDeck?.isDefault ? 'You play this deck in your duels' : 'Play this deck in your duels') : currentDeck?.isDefault ? 'Already default' : isSampleMode ? 'Will save sample deck and set as default' : 'Set as default deck'}>
                {kampagne ? (currentDeck?.isDefault ? '★ PLAYING' : '☆ PLAY THIS DECK') : (currentDeck?.isDefault ? '★ DEFAULT' : '☆ SET DEFAULT')}
              </button>
              <div style={{ height: 1, background: 'var(--bg4)', margin: '2px 0' }} />
              <button className="btn" style={{ padding: '6px 8px', fontSize: 10, width: '100%' }} onClick={exportDeck} disabled={!currentDeck}>📤 EXPORT</button>
              {/* Academy: kein Import (eine Textliste kennt keinen Besitz) */}
              {!kampagne && <label className="btn" style={{ padding: '6px 8px', fontSize: 10, width: '100%', cursor: 'pointer', textAlign: 'center' }}>
                📥 IMPORT<input ref={importFileRef} type="file" accept=".txt" onChange={importDeck} style={{ display: 'none' }} />
              </label>}
            </div>

            {/* Eigene Decks direkt in der linken Spalte (statt freier Flaeche zwischen IMPORT und NEW DECK): zum Wechseln muss die Liste oben nicht mehr
                aufgeklappt werden. Dieselben Eintraege und derselbe Wechsel wie im ausgeklappten Dropdown (nur EIGENE Decks: normale, Cubes, gedraftete;
                Starter-/Structure-Decks bleiben im Dropdown). Scrollt, wenn es viele sind. */}
            {(() => {
              const eintrag = (d, i, symbol, farbe) => {
                const v = isDeckLegal(d); const hasChanges = unsaved[d.id];
                return (
                  <div key={d.id} role="button" className={'deck-list-item' + (i === activeIdx && !isSampleMode ? ' active' : '')}
                    title={d.name} onClick={() => { setActiveIdx(i); setSampleActive(-1); }}>
                    {symbol ? <span style={{ color: farbe, fontSize: 10 }}>{symbol}</span> : (d.isDefault ? <span style={{ color: '#fad54a', fontSize: 10 }}>★</span> : null)}
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}{hasChanges ? ' *' : ''}</span>
                    <span style={{ fontSize: 8, color: v.legal ? 'var(--success)' : 'var(--danger)' }}>{v.legal ? '✓' : '✗'}</span>
                  </div>
                );
              };
              const normale = decks.map((d, i) => ({ d, i })).filter(e => !isCubeDeck(e.d) && e.d.mode !== 'drafted');
              const cubes = decks.map((d, i) => ({ d, i })).filter(e => isCubeDeck(e.d));
              const gedraftet = decks.map((d, i) => ({ d, i })).filter(e => e.d.mode === 'drafted');
              const kopf = (text, farbe) => <div style={{ padding: '6px 8px 4px', fontSize: 9, color: farbe || 'var(--text2)', fontWeight: 700, borderTop: '1px solid var(--bg4)', marginTop: 4 }}>{text}</div>;
              return (
                <div className="deck-list-kompakt" style={{ flex: 1, minHeight: 0, overflowY: 'auto', borderTop: '1px solid var(--bg4)', marginTop: 4 }}>
                  <div className="orbit-font" style={{ padding: '6px 8px 4px', fontSize: 9, color: 'var(--text2)', fontWeight: 700 }}>{kampagne ? 'ACADEMY DECKS' : 'YOUR DECKS'}</div>
                  {normale.map(({ d, i }) => eintrag(d, i))}
                  {cubes.length > 0 && kopf('CUBES')}
                  {cubes.map(({ d, i }) => eintrag(d, i, '🧊', '#b3d8f9'))}
                  {gedraftet.length > 0 && kopf('🏆 DRAFTED DECKS', '#fad54a')}
                  {gedraftet.map(({ d, i }) => eintrag(d, i, '🏆', '#fad54a'))}
                </div>
              );
            })()}

            {/* New Deck / New Cube */}
            <button className="btn" style={{ margin: '8px 8px 4px', padding: 6, fontSize: 10 }} onClick={neuesDeck}>+ NEW DECK</button>
            {!kampagne && <button className="btn" style={{ margin: '0 8px 8px', padding: 6, fontSize: 10 }} onClick={async () => {
              try {
                const cubeNumber = decks.filter(d => isCubeDeck(d)).length + 1;
                const data = await api('/decks', { method: 'POST', body: JSON.stringify({ name: 'Cube ' + cubeNumber, mode: 'cube' }) });
                setDecks([...decks, data.deck]);
                setActiveIdx(decks.length);
                setSampleActive(-1);
              } catch (e) { notify(e.message, 'error'); }
            }}>+ NEW CUBE</button>}

            {/* Deck list — opens as a dropdown overlaying the buttons above */}
            {deckDropdownOpen && (
              <div className="deck-dropdown-list" style={{ position: 'absolute', inset: 0, background: 'var(--bg2)', overflowY: 'auto', zIndex: 200, boxShadow: '0 6px 16px rgba(0,0,0,.5)' }}>
                <div className="orbit-font" style={{ padding: 8, fontSize: 10, color: 'var(--text2)', fontWeight: 700 }}>{kampagne ? 'ACADEMY DECKS' : 'YOUR DECKS'}</div>
                {/* v1323 (Tester-Wunsch): „New Deck" auch direkt in der Liste */}
                <button className="btn" style={{ margin: '0 8px 6px', padding: 6, fontSize: 10, width: 'calc(100% - 16px)' }}
                  onClick={async () => { await neuesDeck(); setDeckDropdownOpen(false); }}>+ NEW DECK</button>
                {decks.map((d, i) => {
                  if (isCubeDeck(d)) return null;
                  if (d.mode === 'drafted') return null;
                  const v = isDeckLegal(d); const hasChanges = unsaved[d.id];
                  return (
                    <div key={d.id} role="button" className={'deck-list-item' + (i === activeIdx && !isSampleMode ? ' active' : '')} onClick={() => { setActiveIdx(i); setSampleActive(-1); setDeckDropdownOpen(false); }}>
                      {d.isDefault && <span style={{ color: '#fad54a', fontSize: 10 }}>★</span>}
                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}{hasChanges ? ' *' : ''}</span>
                      <span style={{ fontSize: 8, color: v.legal ? 'var(--success)' : 'var(--danger)' }}>{v.legal ? '✓' : '✗'}</span>
                    </div>
                  );
                })}
                {(() => {
                  const cubeEntries = decks.map((d, i) => ({ d, i })).filter(e => isCubeDeck(e.d));
                  if (cubeEntries.length === 0) return null;
                  return (
                    <>
                      <div style={{ padding: '6px 8px 4px', display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--bg4)', marginTop: 4 }}>
                        <span style={{ fontSize: 9, color: 'var(--text2)', fontWeight: 700, flex: 1 }}>CUBES</span>
                      </div>
                      {cubeEntries.map(({ d, i }) => {
                        const v = isDeckLegal(d); const hasChanges = unsaved[d.id];
                        return (
                          <div key={d.id} role="button" className={'deck-list-item' + (i === activeIdx && !isSampleMode ? ' active' : '')} onClick={() => { setActiveIdx(i); setSampleActive(-1); setDeckDropdownOpen(false); }}>
                            <span style={{ color: '#b3d8f9', fontSize: 10 }}>🧊</span>
                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}{hasChanges ? ' *' : ''}</span>
                            <span style={{ fontSize: 8, color: v.legal ? 'var(--success)' : 'var(--danger)' }}>{v.legal ? '✓' : '✗'}</span>
                          </div>
                        );
                      })}
                    </>
                  );
                })()}
                {(() => {
                  const draftedEntries = decks
                    .map((d, i) => ({ d, i }))
                    .filter(e => e.d.mode === 'drafted');
                  if (draftedEntries.length === 0) return null;
                  return (
                    <>
                      <div style={{ padding: '6px 8px 4px', display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--bg4)', marginTop: 4 }}>
                        <span style={{ fontSize: 9, color: '#fad54a', fontWeight: 700, flex: 1 }}>🏆 DRAFTED DECKS</span>
                      </div>
                      {draftedEntries.map(({ d, i }) => {
                        const hasChanges = unsaved[d.id];
                        const meta = d.cubeDraftMeta || {};
                        const tip = meta.cubeName
                          ? `Drafted from "${meta.cubeName}"${meta.draftedAt ? ` on ${new Date(meta.draftedAt).toLocaleDateString()}` : ''}`
                          : 'Cube-drafted deck';
                        return (
                          <div key={d.id} role="button" title={tip}
                            className={'deck-list-item' + (i === activeIdx && !isSampleMode ? ' active' : '')}
                            onClick={() => { setActiveIdx(i); setSampleActive(-1); setDeckDropdownOpen(false); }}>
                            <span style={{ color: '#fad54a', fontSize: 10 }}>🏆</span>
                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}{hasChanges ? ' *' : ''}</span>
                          </div>
                        );
                      })}
                    </>
                  );
                })()}
                {sampleDecks.length > 0 && (() => {
                  // Split sample decks into Structure (owned shop decks) and
                  // Starter (always-free) categories. Each section gets its
                  // own collapsible header. sampleActive still indexes the
                  // original sampleDecks array so persistent state / selection
                  // remains stable across renders.
                  const structureDecks = sampleDecks
                    .map((d, i) => ({ d, i }))
                    .filter(e => e.d.isStructure);
                  const starterDecks = sampleDecks
                    .map((d, i) => ({ d, i }))
                    .filter(e => !e.d.isStructure);
                  const renderSampleRow = ({ d, i }) => {
                    const v = isDeckLegal(d); const hasChanges = unsaved[d.id];
                    return (
                      <div key={d.id} role="button" className={'deck-list-item deck-list-sample' + (isSampleMode && sampleActive === i ? ' active' : '')}
                        onClick={() => { setSampleActive(i); setDeckDropdownOpen(false); }}>
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}{hasChanges ? ' *' : ''}</span>
                        <span style={{ fontSize: 8, color: v.legal ? 'var(--success)' : 'var(--danger)' }}>{v.legal ? '✓' : '✗'}</span>
                      </div>
                    );
                  };
                  return (
                    <>
                      {structureDecks.length > 0 && (
                        <>
                          <div style={{ padding: '6px 8px 4px', display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--bg4)', marginTop: 4 }}>
                            <span style={{ fontSize: 9, color: 'var(--text2)', fontWeight: 700, flex: 1 }}>STRUCTURE DECKS</span>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--accent)', padding: 0 }}
                              onClick={() => setShowStructures(v => !v)}>{showStructures ? 'Hide' : 'Show'}</button>
                          </div>
                          {showStructures && structureDecks.map(renderSampleRow)}
                        </>
                      )}
                      {starterDecks.length > 0 && (
                        <>
                          <div style={{ padding: '6px 8px 4px', display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--bg4)', marginTop: 4 }}>
                            <span style={{ fontSize: 9, color: 'var(--text2)', fontWeight: 700, flex: 1 }}>STARTER DECKS</span>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 9, color: 'var(--accent)', padding: 0 }}
                              onClick={() => setShowStarters(v => !v)}>{showStarters ? 'Hide' : 'Show'}</button>
                          </div>
                          {showStarters && starterDecks.map(renderSampleRow)}
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

        {/* ── CENTER: ALL DECK SECTIONS ── */}
        <div className="db-panel-center" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Scrollable deck body. Kleinansicht (FoilKleinContext): ein Cube mit 512 Karten trug sonst ~80 Foil-Karten mit voller
              Foil-Schicht (Baender, Funken, Staub, animierte Rahmen) — das war der Scroll-Lag (Als Befund 2.10.). */}
          <FoilKleinContext.Provider value={true}><FoilReduziertContext.Provider value={true}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px' }}>

            {isCube && (
              <DropSection sectionId="main"
                onDrop={(d) => { if (d?.cardName) addCardTo(d.cardName, 'main'); }}
                onDragPos={onGalleryDragPos} className="deck-section">
                <SecHeader sec="main" color="#b3d8f9" icon="🧊" label="CUBE"
                  count={(currentDeck?.mainDeck||[]).length} max={CUBE_SIZE}
                  extra={<TipBtn tip="Sort" className="btn" style={{ padding:'2px 6px', fontSize:8 }} onClick={() => sortSec('main')}>↕</TipBtn>} />
                <div className="deck-section-body" data-deck-section="main">
                  {buildCubeDisplay(currentDeck?.mainDeck || []).map((item, idx) => {
                    if (item.isEmpty) return <div key={'cube-empty-'+idx} className="deck-drag-slot deck-empty-slot"><div className="card-slot" style={{ width: '100%', height: '100%', fontSize: 9 }} /></div>;
                    const card = CARDS_BY_NAME[item.card]; if (!card) return null;
                    const isDragging = deckDrag && deckDrag.section === 'main' && deckDrag.fromIdx === item.origIdx;
                    const cubeStackClick = (e) => {
                      const isCover = currentDeck?.coverCard === item.card;
                      const hasSkins = SKINS_DB[item.card] && SKINS_DB[item.card].length > 0;
                      const menuItems = [
                        isCover
                          ? { label: 'Remove as cover card', icon: '✕', color: 'var(--danger)', action: () => setCoverCard('') }
                          : { label: 'Make this the cover card', icon: '⭐', color: '#fad54a', action: () => setCoverCard(item.card) },
                      ];
                      if (hasSkins) {
                        const availOpts = ownedSkins ? SKINS_DB[item.card].filter(s => ownedSkins.has(s)) : SKINS_DB[item.card].filter(s => !window.UNLOCKABLE_SKINS.has(s));
                        if (availOpts.length > 0) {
                          menuItems.push({ label: 'Select skin', icon: '🎨', color: 'var(--accent)', action: () => setSkinGallery({ cardName: item.card, options: availOpts }) });
                        }
                      }
                      menuItems.push({ label: 'Remove 1 copy', icon: '🗑', color: 'var(--danger)', action: () => removeFrom(item.card, 'main', item.origIdx) });
                      if (item.count > 1) {
                        menuItems.push({ label: 'Remove all ' + item.count + ' copies', icon: '🗑', color: 'var(--danger)', action: () => {
                          const filtered = (currentDeck?.mainDeck || []).filter(n => n !== item.card);
                          updateSections({ main: filtered });   // Rarities: nur Common im Cube, alignRarList leitet sie ab
                          if (window.playSFX) window.playSFX('discard');
                        } });
                      }
                      setCtxMenu({ x: e.clientX, y: e.clientY, items: menuItems });
                    };
                    return <div key={'cube-'+item.card} className={'deck-drag-slot' + (isDragging ? ' deck-dragging' : '')} data-touch-drag="1"
                      onMouseDown={(e) => onDeckCardMouseDown(e, 'main', item.origIdx, item.card)}
                      onTouchStart={(e) => onDeckCardMouseDown(e, 'main', item.origIdx, item.card)}
                      onContextMenu={(e) => { e.preventDefault(); removeFrom(item.card, 'main', item.origIdx); }}
                      style={{ position: 'relative' }}>
                      <CardMini card={card} onClick={cubeStackClick} isCover={item.card === currentDeck?.coverCard} skins={viewSkins} />
                      {item.count > 1 && (
                        <div style={{
                          position: 'absolute', bottom: 2, right: 2,
                          background: 'rgba(0,0,0,.85)', color: '#fff',
                          border: '1px solid #b3d8f9', borderRadius: 4,
                          padding: '1px 5px', fontSize: 11, fontWeight: 700,
                          fontFamily: "var(--font-body), sans-serif", lineHeight: 1.2,
                          pointerEvents: 'none', zIndex: 2
                        }}>×{item.count}</div>
                      )}
                    </div>;
                  })}
                </div>
              </DropSection>
            )}

            {!isCube && <>
            {/* ── HEROES ── */}
            <DropSection sectionId="hero" onDrop={(d, mx, my) => {
              const dt = findDropTarget(mx, my, null, -1);
              const slot = dt && dt.section === 'hero' ? dt.idx : null;
              handleDrop('hero', { ...d, targetSlot: slot }, mx, my);
            }} onDragPos={onGalleryDragPos} className="deck-section">
              <SecHeader sec="heroes" color="#ba74ff" icon="👑" label="HEROES" count={heroes.filter(h=>h&&h.hero).length} max={heroSoll} />
              <div className="db-hero-row" data-deck-section="hero">
                {heroes.map((h, i) => {
                  // ★ v992 (Als Vorgabe 12.9.): Mit „Zhigao, the Heavenly
                  // Emperor" im Team besteht die Aufstellung aus ZWEI
                  // Helden. Der uebrige Platz ist nicht nutzbar und wird
                  // durchgekreuzt — dieselbe Optik wie eine von „Boulder
                  // in a Bottle" blockierte Support Zone.
                  const gesperrt = !(h && h.hero) && gesperrteHeldenPlaetze.has(i);
                  const isDropTarget = (() => {
                    if (galleryDragOver && galleryDragOver.section === 'hero') return true;
                    if (deckDrag) {
                      const dt = findDropTarget(deckDrag.mouseX, deckDrag.mouseY, null, -1);
                      return dt && dt.section === 'hero' && dt.idx === i;
                    }
                    return false;
                  })();
                  return (
                  <HeroSlot key={i} slotIndex={i} onSwap={swapHeroes}>
                    <div data-hero-slot={i} className={'db-hero-slot' + (isDropTarget ? ' drop-target' : '')}>
                      {/* Hero card — scales with the row width via .db-hero-card (aspect 5:7) */}
                      {h && h.hero && CARDS_BY_NAME[h.hero] ? (
                        <div className="db-hero-card" data-touch-drag="1"
                          onMouseDown={(e) => onDeckCardMouseDown(e, 'hero', i, h.hero)}
                          onTouchStart={(e) => onDeckCardMouseDown(e, 'hero', i, h.hero)}
                          onContextMenu={(e) => { e.preventDefault(); removeFrom(h.hero, 'hero', i); }}>
                          <CardMini card={cardWithRarity(h.hero, currentDeck?.rarities?.heroes?.[i]?.hero)}
                            onClick={(e) => showCoverMenu(h.hero, e, 'hero', i)}
                            isCover={h.hero === currentDeck?.coverCard} skins={viewSkins} />
                          <button style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: '#fff',
                            border: 'none', width: 18, height: 18, fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}
                            onClick={() => removeFrom(h.hero, 'hero', i)}>✕</button>
                        </div>
                      ) : gesperrt ? (
                        <div className="db-hero-card">
                          <div className="card-slot db-hero-slot-blocked">
                            <span className="db-hero-slot-x">✕</span>
                          </div>
                        </div>
                      ) : (
                        <div className="db-hero-card">
                          <div className="card-slot"><span>Hero {i + 1}</span></div>
                        </div>
                      )}
                      {/* Starting Abilities: two cards stacked, each at aspect 5:7 — see .db-hero-abilities */}
                      <div className="db-hero-abilities">
                        {[h?.ability1, h?.ability2].map((ab, ai) => {
                          const abCard = ab ? CARDS_BY_NAME[ab] : null;
                          if (abCard) return <CardMini key={ai} card={cardWithRarity(ab, currentDeck?.rarities?.heroes?.[i]?.['ability' + (ai + 1)])}
                            onClick={() => { if (!isCube && ownedRarities(ab, true).length > 1) setRarPick({ name: ab, sec: 'hero', idx: i, field: 'ability' + (ai + 1), items: [] }); }} />;
                          return (
                            <div key={ai} className="ability-slot" style={{ padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {ab ? <span style={{ color: '#ffeb1a' }}>{ab}</span> : <span style={{ color: 'var(--text2)' }}>Ability {ai + 1}</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </HeroSlot>
                  );
                })}
              </div>
            </DropSection>

            {/* ── MAIN DECK ── */}
            <DropSection sectionId="main" onDrop={(d, mx, my) => handleDrop('main', d, mx, my)} onDragPos={onGalleryDragPos} className="deck-section">
              <SecHeader sec="main" color="#1ca9fd" icon="📋" label="MAIN DECK" count={(currentDeck?.mainDeck||[]).length} max={window.mainDeckMax ? window.mainDeckMax(currentDeck) : 60}
                extra={<><TipBtn tip="Shuffle" className="btn" style={{ padding:'2px 6px', fontSize:8 }} onClick={shuffleMain}>🔀</TipBtn><TipBtn tip="Sort" className="btn" style={{ padding:'2px 6px', fontSize:8 }} onClick={() => sortSec('main')}>↕</TipBtn></>} />
              <div className={'deck-section-body' + (handHighlight ? ' hand-veil' : '')} data-deck-section="main">
                {buildDeckDisplay('main', currentDeck?.mainDeck || []).map((item, idx) => {
                  if (item.isGap) return <div key={'gap-'+idx} className="deck-drag-gap" />;
                  if (item.isEmpty) return <div key={'empty-'+idx} className="deck-drag-slot deck-empty-slot"><div className="card-slot" style={{ width: '100%', height: '100%', fontSize: 9 }} /></div>;
                  const card = CARDS_BY_NAME[item.card]; if (!card) return null;
                  const isDragging = deckDrag && deckDrag.section === 'main' && deckDrag.fromIdx === item.origIdx;
                  return <div key={'m-'+item.origIdx} className={'deck-drag-slot' + (isDragging ? ' deck-dragging' : '') + (handHighlight && item.origIdx < 6 ? ' deck-hand-highlight' : '')} data-touch-drag="1"
                    onMouseDown={(e) => onDeckCardMouseDown(e, 'main', item.origIdx, item.card)}
                    onTouchStart={(e) => onDeckCardMouseDown(e, 'main', item.origIdx, item.card)}
                    onContextMenu={(e) => { e.preventDefault(); removeFrom(item.card, 'main', item.origIdx); }}>
                    <CardMini card={cardWithRarity(item.card, currentDeck?.rarities?.main?.[item.origIdx])} onClick={(e) => showCoverMenu(item.card, e, 'main', item.origIdx)} isCover={item.card === currentDeck?.coverCard} skins={viewSkins} />
                  </div>;
                })}
              </div>
            </DropSection>

            {/* ── POTION DECK ── */}
            <DropSection sectionId="potion" onDrop={(d, mx, my) => handleDrop('potion', d, mx, my)} onDragPos={onGalleryDragPos} className="deck-section">
              <SecHeader sec="potion" color="#b29466" icon="🧪" label="POTION DECK" count={(currentDeck?.potionDeck||[]).length} max={15}
                note={potionPermissions(currentDeck).length > 0 && potionClauses(currentDeck).length === 0 ? '(0 or 5–15 · any card, max 2 each)' : '(0 or 5–15)'}
                extra={<TipBtn tip="Sort" className="btn" style={{ padding:'2px 6px', fontSize:8 }} onClick={() => sortSec('potion')}>↕</TipBtn>} />
              <div className="deck-section-body" data-deck-section="potion">
                {buildDeckDisplay('potion', currentDeck?.potionDeck || []).map((item, idx) => {
                  if (item.isGap) return <div key={'gap-'+idx} className="deck-drag-gap" />;
                  if (item.isEmpty) return <div key={'empty-'+idx} className="deck-drag-slot deck-empty-slot"><div className="card-slot" style={{ width: '100%', height: '100%', fontSize: 9 }} /></div>;
                  const card = CARDS_BY_NAME[item.card]; if (!card) return null;
                  const isDragging = deckDrag && deckDrag.section === 'potion' && deckDrag.fromIdx === item.origIdx;
                  return <div key={'p-'+item.origIdx} className={'deck-drag-slot' + (isDragging ? ' deck-dragging' : '')} data-touch-drag="1"
                    onMouseDown={(e) => onDeckCardMouseDown(e, 'potion', item.origIdx, item.card)}
                    onTouchStart={(e) => onDeckCardMouseDown(e, 'potion', item.origIdx, item.card)}
                    onContextMenu={(e) => { e.preventDefault(); removeFrom(item.card, 'potion', item.origIdx); }}>
                    <CardMini card={cardWithRarity(item.card, currentDeck?.rarities?.potion?.[item.origIdx])} onClick={(e) => showCoverMenu(item.card, e, 'potion', item.origIdx)} isCover={item.card === currentDeck?.coverCard} skins={viewSkins} />
                  </div>;
                })}
              </div>
            </DropSection>

            {/* ── SIDE DECK ── (nicht in der Academy) */}
            {!kampagne && <DropSection sectionId="side" onDrop={(d, mx, my) => handleDrop('side', d, mx, my)} onDragPos={onGalleryDragPos} className="deck-section">
              <SecHeader sec="side" color="#7f7f7f" icon="📦" label="SIDE DECK" count={(currentDeck?.sideDeck||[]).length} max={15}
                extra={<TipBtn tip="Sort" className="btn" style={{ padding:'2px 6px', fontSize:8 }} onClick={() => sortSec('side')}>↕</TipBtn>} />
              <div className="deck-section-body" data-deck-section="side">
                {buildDeckDisplay('side', currentDeck?.sideDeck || []).map((item, idx) => {
                  if (item.isGap) return <div key={'gap-'+idx} className="deck-drag-gap" />;
                  if (item.isEmpty) return <div key={'empty-'+idx} className="deck-drag-slot deck-empty-slot"><div className="card-slot" style={{ width: '100%', height: '100%', fontSize: 9 }} /></div>;
                  const card = CARDS_BY_NAME[item.card]; if (!card) return null;
                  const isDragging = deckDrag && deckDrag.section === 'side' && deckDrag.fromIdx === item.origIdx;
                  return <div key={'s-'+item.origIdx} className={'deck-drag-slot' + (isDragging ? ' deck-dragging' : '')} data-touch-drag="1"
                    onMouseDown={(e) => onDeckCardMouseDown(e, 'side', item.origIdx, item.card)}
                    onTouchStart={(e) => onDeckCardMouseDown(e, 'side', item.origIdx, item.card)}
                    onContextMenu={(e) => { e.preventDefault(); removeFrom(item.card, 'side', item.origIdx); }}>
                    <CardMini card={cardWithRarity(item.card, currentDeck?.rarities?.side?.[item.origIdx])} onClick={(e) => showCoverMenu(item.card, e, 'side', item.origIdx)} isCover={item.card === currentDeck?.coverCard} skins={viewSkins} />
                  </div>;
                })}
              </div>
            </DropSection>}
            </>}

          </div>
          </FoilReduziertContext.Provider></FoilKleinContext.Provider>
        </div>

        {/* ── RIGHT: CARD DATABASE ── */}
        <div className="db-panel-right" ref={galPanelRef} style={{ width: 400, background: 'var(--bg2)', borderLeft: '1px solid var(--bg4)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'relative' }}>
          <div className="orbit-font" style={{ padding: '8px 10px', fontSize: 11, color: 'var(--text2)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1 }}>{kampagne ? 'YOUR COLLECTION' : 'CARD DATABASE'} ({filteredCards.length} / {vorrat.length})</span>
            <button className="btn" style={{ padding: '2px 8px', fontSize: 9 }} onClick={() => setFiltersCollapsed(c => !c)}
              title={filtersCollapsed ? 'Show filters' : 'Hide filters for more room'}>
              {filtersCollapsed ? '▾ FILTERS' : '▴ FILTERS'}
            </button>
          </div>
          {/* Filters */}
          {!filtersCollapsed && (
          <div style={{ padding: '4px 8px 8px', borderBottom: '1px solid var(--bg4)', flexShrink: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
              <input className="db-filter-input" placeholder="Search name..." value={filters.name} onChange={e => setFilters(p => ({ ...p, name: e.target.value }))} style={{ gridColumn: '1/3' }} />
              <input className="db-filter-input" placeholder="Search effect text..." value={filters.effect} onChange={e => setFilters(p => ({ ...p, effect: e.target.value }))} style={{ gridColumn: '1/3' }} />
              <PPSelect className="db-filter-select" value={filters.cardType} onChange={e => setFilters(p => ({ ...p, cardType: e.target.value }))}><option value="">All Types</option>{CARD_TYPES.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <PPSelect className="db-filter-select" value={filters.subtype} onChange={e => setFilters(p => ({ ...p, subtype: e.target.value }))}><option value="">All Subtypes</option>{SUBTYPES.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              {/* ★ v1166: Doppelschulen — nur Attacks/Spells/Creatures mit zwei Spell Schools */}
              <PPSelect className="db-filter-select" value={filters.doubles} disabled={!doppelMoeglich}
                title={doppelMoeglich
                  ? 'Show only Attacks, Spells and Creatures with two Spell Schools'
                  : 'No Attacks, Spells or Creatures in the current selection'}
                onChange={e => setFilters(p => ({ ...p, doubles: e.target.value }))}
                style={{ gridColumn: '1/3', opacity: doppelMoeglich ? 1 : .45 }}>
                <option value="">Spell Schools: Show all</option>
                <option value="double">Spell Schools: Double only</option>
              </PPSelect>
              <PPSelect className="db-filter-select" value={filters.archetype} onChange={e => setFilters(p => ({ ...p, archetype: e.target.value }))} style={{ gridColumn: '1/3' }}><option value="">All Archetypes</option>{ARCHETYPES.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <PPSelect className="db-filter-select" value={filters.ss1} onChange={e => setFilters(p => ({ ...p, ss1: e.target.value }))}><option value="">Spell School 1</option>{SPELL_SCHOOLS.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <PPSelect className="db-filter-select" value={filters.ss2} onChange={e => setFilters(p => ({ ...p, ss2: e.target.value }))}><option value="">Spell School 2</option>{SPELL_SCHOOLS.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <PPSelect className="db-filter-select" value={filters.sa1} onChange={e => setFilters(p => ({ ...p, sa1: e.target.value }))}><option value="">Starting Ability 1</option>{STARTING_ABILITIES.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <PPSelect className="db-filter-select" value={filters.sa2} onChange={e => setFilters(p => ({ ...p, sa2: e.target.value }))}><option value="">Starting Ability 2</option>{STARTING_ABILITIES.map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}</PPSelect>
              <input className="db-filter-input" type="number" placeholder="Level" value={filters.level} onChange={e => setFilters(p => ({ ...p, level: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="Cost" value={filters.cost} onChange={e => setFilters(p => ({ ...p, cost: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="HP" value={filters.hp} onChange={e => setFilters(p => ({ ...p, hp: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="ATK" value={filters.atk} onChange={e => setFilters(p => ({ ...p, atk: e.target.value }))} />
            </div>
            {(() => { const anyActive = Object.values(filters).some(v => v !== ''); return (
              <button className="btn" style={{ width: '100%', padding: 4, fontSize: 10, marginTop: 5 }} disabled={!anyActive}
                onClick={() => setFilters({ name:'',effect:'',cardType:'',subtype:'',doubles:'',archetype:'',sa1:'',sa2:'',ss1:'',ss2:'',level:'',cost:'',hp:'',atk:'' })}>CLEAR FILTERS</button>
            ); })()}
          </div>
          )}
          {/* Card grid */}
          <div className="db-gallery-wrap" style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex' }}>
          <div className="db-gallery-scroll" ref={galerieScrollRef} style={{ flex: 1, minWidth: 0, overflowY: 'auto', padding: 6, ...(istTouch ? { paddingRight: 40, scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } : {}) }}>
            {/* v1299: Kleinansicht — leichte Foil-Schicht (FoilKleinContext, app-shared). */}
            <FoilKleinContext.Provider value={true}><FoilReduziertContext.Provider value={true}><div className="db-card-grid" ref={gridRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
              {pageCards.map((card, i) => {
                const canMain = canAddCard(currentDeck || {}, card.name, 'main');
                const canHero = canAddCard(currentDeck || {}, card.name, 'hero');
                const canPotion = canAddCard(currentDeck || {}, card.name, 'potion');
                const canSide = canAddCard(currentDeck || {}, card.name, 'side');
                const canAny = canMain || canHero || canPotion || canSide;
                // Gezeigt wird die Rarity, die die naechste Kopie bekaeme (gewaehlte, sonst hoechste freie).
                const shown = cardWithRarity(card.name, galleryRarity(card.name)) || card;
                const mini = (
                  <CardMini key={card.name + '-' + i} card={shown} dimmed={!canAny}
                    skins={viewSkins}
                    onClick={(e) => showAddMenu(card.name, e)}
                    onRightClick={() => autoAdd(card.name)}
                    dragData={canAny ? { cardName: card.name } : null}
                    onTouchDragStart={canAny ? (e) => startGalleryTouchDrag(card, e) : undefined}
                    inGallery
                    style={{ width: '100%', height: 120 }} />
                );
                if (!kampagne) return mini;
                // Academy: freie Kopien (besessen minus im Deck), gleiche Plakette wie der Cube-Stapel
                const frei = ppAcadOwnedTotal(kampOwned, card.name) - ppAcadUsed(currentDeck || {}, card.name);
                return (
                  <div key={card.name + '-' + i} style={{ position: 'relative' }} data-acad-free={frei}>
                    {mini}
                    <div style={{
                      position: 'absolute', bottom: 2, right: 2,
                      background: 'rgba(0,0,0,.85)', color: '#fff',
                      border: '1px solid #b3d8f9', borderRadius: 4,
                      padding: '1px 5px', fontSize: 11, fontWeight: 700,
                      fontFamily: "var(--font-body), sans-serif", lineHeight: 1.2,
                      pointerEvents: 'none', zIndex: 2
                    }}>×{Math.max(0, frei)}</div>
                  </div>
                );
              })}
            </div></FoilReduziertContext.Provider></FoilKleinContext.Provider>
            {filteredCards.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 12, padding: 20 }}>No cards match filters</div>}
          </div>
          {istTouch && window.TouchScrollbar && <window.TouchScrollbar scrollRef={galerieScrollRef} />}
          </div>
          {pageCount > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 6, borderTop: '1px solid var(--bg4)' }}>
              <button className="btn" style={{ padding: '2px 8px', fontSize: 9 }} onClick={() => setCardPage(p => Math.max(0, p - 1))} disabled={cardPage === 0}>◄</button>
              <span style={{ fontSize: 11, color: 'var(--text2)' }}>{cardPage + 1} / {pageCount}</span>
              <button className="btn" style={{ padding: '2px 8px', fontSize: 9 }} onClick={() => setCardPage(p => Math.min(pageCount - 1, p + 1))} disabled={cardPage >= pageCount - 1}>►</button>
            </div>
          )}
        </div>
      </div>

      {ctxMenu && <CtxMenu x={ctxMenu.x} y={ctxMenu.y} items={ctxMenu.items} onClose={() => setCtxMenu(null)} />}

      {/* Unsaved changes confirmation */}
      {showLeaveConfirm && (
        <div className="modal-overlay" style={{ background: 'rgba(0,0,0,.7)', zIndex: 10001 }}>
          <div className="animate-in" style={{
            background: 'var(--bg2)', border: '2px solid var(--danger)', borderRadius: 12,
            padding: '24px 32px', textAlign: 'center', maxWidth: 320,
          }}>
            <div className="orbit-font" style={{ fontSize: 15, color: 'var(--danger)', marginBottom: 12 }}>
              You have unsaved changes!
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-success" style={{ padding: '8px 24px', fontSize: 12 }}
                onClick={async () => { await saveCurrent(); setShowLeaveConfirm(false); setScreen('menu'); }}>
                💾 Save
              </button>
              <button className="btn btn-danger" style={{ padding: '8px 24px', fontSize: 12 }}
                onClick={() => { setShowLeaveConfirm(false); setScreen('menu'); }}>
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {rarPick && currentDeck && (() => {
        const gal = !!rarPick.gallery;
        const pickAbil = !gal && rarPick.sec === 'hero' && !!rarPick.field && rarPick.field !== 'hero';
        const opts = ownedRarities(rarPick.name, pickAbil);
        const cur = gal ? galleryRarity(rarPick.name) : copyRarity(rarPick);
        const used = rarUsedCounts(currentDeck, !!kampagne)[rarPick.name] || {};
        // Galerie: Einblendung genau ueber dem Galerie-Panel (Portal; im Handy-Layout scrollt das Panel selbst → sichtbarer Ausschnitt).
        const galHost = gal ? galPanelRef.current : null;
        const panelStyle = galHost
          ? { position: 'relative', top: 'auto', left: 'auto', transform: 'none', maxWidth: '100%', maxHeight: '100%', padding: '12px 10px', margin: 'auto' }
          : { maxWidth: 560 };
        const overlayStyle = galHost
          ? { position: 'absolute', left: 0, top: galHost.scrollTop, width: '100%', height: galHost.clientHeight, zIndex: 60, padding: 8, boxSizing: 'border-box' }
          : { background: 'rgba(0,0,0,.7)', zIndex: 10000 };
        const dialog = (
          <div className="modal-overlay" data-rarity-dialog data-rarity-dialog-gallery={galHost ? '1' : undefined} style={overlayStyle} onClick={() => setRarPick(null)}>
            <div className="skin-gallery-panel animate-in" onClick={e => e.stopPropagation()} style={panelStyle}>
              <div className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', marginBottom: 4 }}>{rarPick.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 10 }}>{gal ? 'Choose the rarity for new copies · free / owned' : 'Choose the rarity of this copy · free / owned'}</div>
              <div className="skin-gallery-grid">
                {opts.map(r => {
                  const owned = ownCount(rarPick.name, r, pickAbil);
                  const free = owned - (used[r] || 0);
                  return <RarityOptionCard key={r} name={rarPick.name} rarity={r} skins={viewSkins} width={galHost ? 96 : undefined}
                    selected={r === cur} disabled={r !== cur && owned !== Infinity && free <= 0}
                    countText={owned === Infinity ? '∞' : free + '/' + owned}
                    onPick={(rr) => { if (gal) chooseGalleryRarity(rarPick.name, rr); else { setCopyRarity(rarPick, rr); setRarPick(null); } }} />;
                })}
              </div>
              {(rarPick.items || []).length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 12 }}>
                  {rarPick.items.map((it, i) => (
                    <button key={i} className="btn" disabled={!!it.disabled} style={{ padding: '4px 10px', fontSize: 10, color: it.color }}
                      onClick={() => { if (it.disabled) return; setRarPick(null); it.action(); }}>{it.icon} {it.label}</button>
                  ))}
                </div>
              )}
              <button className="btn" style={{ marginTop: 12, padding: '6px 20px', fontSize: 11 }} onClick={() => setRarPick(null)}>Close</button>
            </div>
          </div>
        );
        return galHost ? ReactDOM.createPortal(dialog, galHost) : dialog;
      })()}

      {skinGallery && (
        <div className="modal-overlay" style={{ background: 'rgba(0,0,0,.7)', zIndex: 10000 }} onClick={() => setSkinGallery(null)}>
          <div className="skin-gallery-panel animate-in" onClick={e => e.stopPropagation()}>
            <div className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', marginBottom: 12 }}>
              🎨 Select Skin — {skinGallery.cardName}
            </div>
            <div className="skin-gallery-grid">
              <div className={'skin-gallery-item' + (!currentDeck?.skins?.[skinGallery.cardName] ? ' skin-selected' : '')}
                onClick={() => { setSkin(skinGallery.cardName, null); setSkinGallery(null); }}>
                <img src={cardImageUrl(skinGallery.cardName)} draggable={false} />
                <div className="skin-gallery-label">Original</div>
              </div>
              {skinGallery.options.map(skinName => (
                <div key={skinName} className={'skin-gallery-item' + (currentDeck?.skins?.[skinGallery.cardName] === skinName ? ' skin-selected' : '')}
                  onClick={() => { setSkin(skinGallery.cardName, skinName); setSkinGallery(null); }}>
                  {/* Skin-Karten teilen die Foils ihrer Base-Karte (CardFoil): ohne eigenes Skin-Holo. */}
                  <div style={{ position: 'relative' }}>
                    <img src={skinImageUrl(skinName)} draggable={false} />
                    {window.CardFoil && <window.CardFoil card={window.CARDS_BY_NAME[skinGallery.cardName]} skin={skinName} />}
                  </div>
                  <div className="skin-gallery-label">{skinName}</div>
                </div>
              ))}
            </div>
            <button className="btn" style={{ marginTop: 12, padding: '6px 20px', fontSize: 11 }}
              onClick={() => setSkinGallery(null)}>Close</button>
          </div>
        </div>
      )}

      {/* Floating deck drag card — v837: `fixed` im gezoomten Bildschirm,
          Fingerposition (Fensterpixel) in Layoutpixel gewandelt. */}
      {deckDrag && deckDrag.card && (() => { const p = window.ppLayoutXY(deckDrag.mouseX, deckDrag.mouseY); return (
        <div className="hand-floating-card" style={{ left: p.x - 43, top: p.y - 60 }}>
          <CardMini card={deckDrag.card} onClick={() => {}} />
        </div>
      ); })()}
      {galleryTouchDrag && (() => { const p = window.ppLayoutXY(galleryTouchDrag.mouseX, galleryTouchDrag.mouseY); return (
        <div className="hand-floating-card" style={{ left: p.x - 43, top: p.y - 60 }}>
          <CardMini card={galleryTouchDrag.card} onClick={() => {}} />
        </div>
      ); })()}
    </div>
  );
}


// ═══════════════════════════════════════════
//  GAME BOARD
// ═══════════════════════════════════════════


// ===== CROSS-FILE EXPORTS =====
window.DeckBuilder = DeckBuilder;
window.cardWithRarity = cardWithRarity;   // Karte mit gesetztem `rarity` (Draft-Anzeige in app-main nutzt es mit)
