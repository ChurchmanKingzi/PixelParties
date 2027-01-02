// ═══════════════════════════════════════════
//  PIXEL PARTIES — PUZZLE CREATOR (SANDBOX)
//  Reuses existing board layout classes and
//  game-engine-compatible data structures.
// ═══════════════════════════════════════════
const { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, useContext } = React;
const { AppContext, cardImageUrl, VolumeControl, CARDS_BY_NAME, CardTooltipContent, useCardTooltip, StatusBadges, BuffColumn, GameTooltip, socket, PxIcon } = window;

// Groesse des Galerie-Sichtfensters und der Nachlade-Schwelle. 120 deckt
// bei 3 bzw. 5 Spalten mehrere Bildschirmhoehen ab, ist also nie sichtbar
// als „Liste hoert auf".
const GALLERY_PAGE = 120;
const GALLERY_GROW_MARGIN = 600;
const { FrozenOverlay, NegatedOverlay, BurnedOverlay, BleedingOverlay, PoisonedOverlay, HealReversedOverlay, ImmuneIcon } = window;

// ── Stun im Editor ──
// Der Editor zeigt seine Helden/Kreaturen als stehende Karten (keine Sprite-Figur). Der Stun-Status bekommt hier dieselben kreisenden Pixelsterne wie im
// Spiel (app-fx-64, `window.PpFx64Sterne`), nicht mehr die alten Blitze: deren `.status-stunned-overlay` färbte die Karte unter den Blitzen schwarz
// (die Pixel-Pipeline `pixel-hart.js` mischt einen hellen Alpha-Hintergrund zu einer deckenden Farbe; Überlagerungen über Karten gehören nicht dazu).
// Maße in Sprite-Pixeln (1 Zelle = Hero-Pixel = 2,8125 × --board-scale, genau wie `HeroIdleSprite`): Ursprung = obere Mitte der Zone, die Sterne kreisen
// auf dem oberen Kartendrittel (Mitte 10 Zellen unter dem Zonenrand) und bleiben so ganz innerhalb der Zone (`.board-zone` schneidet ab). Die Kopfbreite 18 ergibt die
// Standardbahn der Helden (Halbachse 8 Zellen). Eine feste Fassung: ein neues Objekt je Zeichnen würde die Leinwand neu aufsetzen (die Sterne sprängen auf Anfang).
const PZ_STUN_KERN = { x0: -9, x1: 9, y0: 0, y1: 34, oben: 13 };
const PZ_HERO_PIXEL = 2.8125;
/**
 * Stun-Darstellung einer Karte im Editor. Mit der neuen Fassung der Sterne (nicht Retro, keine reduzierte Bewegung, Animationen an) die Leinwand aus dem
 * Spiel; sonst — wie im Spiel — die alten Blitze als Rückfall (`.status-stunned-overlay`).
 */
function PzStunEffekt() {
  const sterne = !!(window.PpFx64Sterne && window.ppFx64Aktiv && window.ppFx64Aktiv());
  if (!sterne) {
    return <div className="status-stunned-overlay"><div className="stun-bolt s1" /><div className="stun-bolt s2" /><div className="stun-bolt s3" /></div>;
  }
  return (
    <div className="status-stunned-sterne" aria-hidden="true">
      <window.PpFx64Sterne kern={PZ_STUN_KERN} mitteX={0} s={PZ_HERO_PIXEL} zf={1} intro={false} />
    </div>
  );
}

// ── Ambient pixel motes for the Puzzle Creator ─────────────────────────
// Same visual language as the battle board (reuses the global
// .board-ambiance / .board-mote CSS and the hand-mote-float keyframes),
// implemented locally because app-puzzle.js loads BEFORE app-board.js and
// cannot reference its components.
//   variant 'board': sparse, dim, long rises — mounted as the FIRST child
//     of .pz-plane-clip so it paints behind the tilted plane (same layer
//     order as BoardAmbiance inside .board-plane-clip in battle).
//   variant 'hand': denser, brighter, short rises — mounted inside the
//     two hand bars; .board-ambiance's overflow:hidden clips the rise at
//     the bar edge.
// Colors mirror the battle defaults (cyan/red + white sparkles) — creator
// players carry no color identity. Strictly decorative: pointer-events
// none via the container class.
function PzAmbiance({ variant }) {
  const motes = useMemo(() => {
    const isHand = variant === 'hand';
    // 27.10.: weniger Motes (vorher 40 / 56): jede laufende Animation kostet bei JEDEM Hauptthread-Frame, und die Motes der Haende liegen
    // hinter den Karten. Die Dichte bleibt als Dunst erkennbar.
    const N = isHand ? 16 : 28;
    const arr = [];
    for (let i = 0; i < N; i++) {
      const dur = (isHand ? 3 : 4) + Math.random() * 5;
      arr.push({
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: 2 + Math.floor(Math.random() * 3),
        dur,
        delay: -Math.random() * dur,
        dx: (Math.random() * 2 - 1) * (isHand ? 22 : 34),
        dy: -((isHand ? 20 : 40) + Math.random() * (isHand ? 60 : 130)),
        max: (isHand ? 0.22 : 0.14) + Math.random() * 0.22,
        color: Math.random() < 0.25 ? '#ffffff'
             : (Math.random() < 0.5 ? '#66b6ff' : '#ec2d62'),
      });
    }
    return arr;
  }, [variant]);
  return (
    <div className="board-ambiance" aria-hidden="true">
      {motes.map((p, i) => (
        <span key={i} className="board-mote" style={{
          top: p.top + '%', left: p.left + '%',
          '--p-size': p.size + 'px', '--p-color': p.color,
          '--p-dur': p.dur + 's', '--p-delay': p.delay + 's',
          '--p-dx': p.dx + 'px', '--p-dy': p.dy + 'px', '--p-max': p.max,
        }} />
      ))}
    </div>
  );
}
const { GameBoard, CardFoil, FoilBrettContext } = window;

// ★ v1202: Schluessel der Ansichtsvorliebe „Area-Hintergruende". Steht
// hier oben neben den uebrigen Modulkonstanten, damit es genau EINEN
// Schreibweisen-Ort gibt (Leser und Schreiber liegen im Bauteil weit
// auseinander).
const PZ_BG_KEY = 'pz-creator-backgrounds';

// Karten, die in einer Support Zone zu ANHÄNGSELN werden (Androphobia: von Haus aus eine Reaction, siehe `PP_ALS_ANHAENGSEL_AUF_BRETT` in app-board.jsx): im Editor gelten sie
// wie ein Attachment — ablegbar in Support Zones, kein Statistik-Dialog, Bild/Tooltip „Attachment".
const pzAlsAnhaengsel = (name) => !!(name && window.PP_ALS_ANHAENGSEL_AUF_BRETT && window.PP_ALS_ANHAENGSEL_AUF_BRETT[name]);
const pzSubtypeImBrett = (c) => pzAlsAnhaengsel(c && c.name) ? 'attachment' : ((c && c.subtype) || '').toLowerCase();

// ★★ v1221: Attachments oeffnen keinen Statistik-Dialog — ausser diesen
// hier, die einen eigenen Schalter mitbringen. „Alliance" steht nicht
// dabei, weil es schon vorher in seine eigene Verbindungswahl abbiegt.
// Waechst die Liste, waechst sie genau hier.
const PZ_ATTACHMENT_MIT_WERTEN = new Set([
  'Anti Magic',        // Stufe 1-3 (editAntiMagicLevel)
  'Regeneration',      // Stufe 1-3 (editRegenerationLevel): als welches Level der Zauber behandelt wird (60/120/180 HP)
]);

// ★ v1212: Ziehquelle → Kartenreihe, die sich neigt. Modulweit, nicht
// im Bauteil: die Tabelle ist konstant, und der Creator rendert
// waehrend eines Zuges bei jeder Mausbewegung neu.
const PZ_HAND_REIHEN = {
  hand: '[data-pz-hand="hand"] .pz-hand-card',
  oppHand: '[data-pz-hand="oppHand"] .pz-hand-card',
  creation: '[data-pz-hand="creationZone"] .pz-hand-card',
  oppCreation: '[data-pz-hand="oppCreationZone"] .pz-hand-card',
};

// ═══════════════════════════════════════════════════════════════
//  ★ v1206 — BELEGUNG DER EDITOR-ZONEN
//
//  Gegenstueck zu `zonenBelegung` im Kampfbrett: dieselbe Idee (nicht
//  den WEG einer Platzierung abhorchen, sondern das ERGEBNIS
//  vergleichen), nur auf dem lokalen Editor-Zustand. Die Schluessel
//  sind absichtlich EXAKT die `data-pz-zone`-Werte der Zonen, damit
//  aus einem geaenderten Schluessel ohne Umrechnung der Selektor wird.
// ═══════════════════════════════════════════════════════════════
function pzZonenBelegung(players, areaZones) {
  const m = new Map();
  const oben = (arr) => (arr && arr.length) ? (arr.length + '|' + arr[arr.length - 1]) : null;
  (players || []).forEach((p, si) => {
    if (!p) return;
    (p.heroes || []).forEach((h, hi) => { if (h?.name) m.set(`${si}-hero-${hi}-0`, h.name); });
    (p.abilityZones || []).forEach((zonen, hi) => (zonen || []).forEach((slot, z) => {
      const v = oben(slot); if (v) m.set(`${si}-ability-${hi}-${z}`, v);
    }));
    (p.supportZones || []).forEach((zonen, hi) => (zonen || []).forEach((slot, z) => {
      const v = oben(slot); if (v) m.set(`${si}-support-${hi}-${z}`, v);
    }));
    (p.surpriseZones || []).forEach((slot, hi) => {
      const v = oben(slot); if (v) m.set(`${si}-surprise-${hi}-0`, v);
    });
    (p.permanents || []).forEach((pm, i) => { if (pm?.name) m.set(`perm|${si}-${i}`, pm.name); });
  });
  (areaZones || []).forEach((arr, si) => (arr || []).forEach((n, i) => {
    if (n) m.set(`${si}-area-0-${i}`, n);
  }));
  return m;
}

const emptyPlayer = () => ({
  heroes: [null, null, null],
  abilityZones: [[[], [], []], [[], [], []], [[], [], []]],
  supportZones: [[[], [], []], [[], [], []], [[], [], []]],
  surpriseZones: [[], [], []],
  hand: [], gold: 0, permanents: [], islandZoneCount: [0, 0, 0],
  mainDeck: [], potionDeck: [], sideDeck: [],
  discardPile: [], deletedPile: [],
  // Coolness Stack — only writable while "Wowhalla, the Hall of the
  // Cool" is in this player's Area zone. The puzzle UI shows / hides
  // the editor accordingly; the array is dropped to [] when Wowhalla
  // leaves the Area in the editor.
  coolnessStack: [],
  creationZone: [],
});

// Dream-Landers attach pairs. Each Creature listed here can hold the
// associated Hero attached underneath via `inst.counters.attachedHero`
// (the generic attach plumbing in `engine.actionAttachHeroToCreature`).
// The puzzle creator surfaces a "hero attached" toggle inside the stat
// editor for these — clicking it sets `_creatureStatuses[hi-slot]
// .attachedHero` to the hero name (or unsets it). The server's puzzle
// loader picks the toggle up and re-runs each creature script's
// `onAttachHero` so HP / counter bumps land identically to the
// in-game attach action.
const ATTACHABLE_HERO_PAIRS = {
  'Goff, the Burnbringer':            'Gon, the Frostbringer',
  'Smug Mastermind Antonia':          'Cool Rescuer Monia',
  'Stellin, the Calm Dictator':       'Stellan, the Calm Cat',
  'Smugbeth, the Rebel of no Rules':  'Lizbeth, the Reaper of the Light',
  'Clausss, the No-Nonsense Cultist': 'Klaus, the Cult Leader',
  'Wolflesia, the Canine Flower':     'Rafflesia, the Poison Princess',
  'Unsettling Opportunist Vullary':   'Cute Princess Mary',
};

// ── Player-level debuff registry ──
//
// Each entry maps a stable key (used in saved puzzle data) to a label
// shown in the Puzzle Creator UI and to the matching player-state
// flag the server applies at puzzle start. Keep in sync with the
// `applyPuzzleDebuffs` function on the server (server.js → createPuzzleGame).
//
// `flagKey` is the player-state property the server sets to `true`
// when this debuff is active. `flashbanged` is special: it also
// requires a tracked Flashbang instance in the deleted pile, handled
// server-side. Any new debuff just needs a registry entry plus a
// matching server-side branch.
const PLAYER_DEBUFF_REGISTRY = [
  { key: 'flashbanged',       label: '⚪ Flashbanged (turn ends after first action)', flagKey: '_flashbangedDebuff' },
  { key: 'summonLocked',      label: '🚫 Summon-locked',                              flagKey: 'summonLocked'        },
  { key: 'actionLocked',      label: '🚫 Action-locked (no Actions, placing still works)', flagKey: 'actionLocked'  },
  { key: 'damageLocked',      label: '🛡️ Damage-locked',                              flagKey: 'damageLocked'        },
  { key: 'oppHandLocked',     label: '🫲 Opp-hand-locked',                            flagKey: 'oppHandLocked'       },
  { key: 'itemLocked',        label: '🔨 Artifact-locked (must delete 1 card to play an Artifact)', flagKey: 'itemLocked'          },
  { key: 'potionLocked',      label: '🧪 Potion-locked',                              flagKey: 'potionLocked'        },
  { key: 'supportSpellLocked',label: '💚 Support-spell-locked',                       flagKey: 'supportSpellLocked'  },
  { key: 'forsaken',          label: '🏴‍☠️ Forsaken (discards delete instead)',         flagKey: '_discardToDeleteActive' },
  { key: 'handLocked',        label: '🔒 Hand-locked (no draw/search)',               flagKey: 'handLocked'          },
];

// ── Per-side multi-select dropdown for starting debuffs ──
//
// Renders a small "⚠️ Debuffs (N)" toggle button. Clicking it opens
// a panel of checkboxes pulled from PLAYER_DEBUFF_REGISTRY; toggling
// a checkbox updates the selected list via `onChange`. The parent
// PuzzleCreator owns `isOpen` so it can ensure only one side's menu
// is open at a time and so an outside click closes it.
//
// The `me` side sits in the staging hand at the BOTTOM of the
// viewport, so its dropdown opens UPWARD (bottom: calc(100% + 4px))
// to avoid landing below the visible area. The `opp` side sits near
// the top of the board, so its dropdown opens DOWNWARD.
function DebuffSelector({ side, selected, onChange, isOpen, onToggle, onClose, kompakt }) {
  const isOpp = side === 'opp';
  const accent = isOpp ? '#e37435' : '#7bbeea';
  const containerRef = useRef(null);

  // Click-outside dismissal — close the dropdown when the user clicks
  // anywhere that isn't this selector's tree.
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, onClose]);

  const toggle = (key) => {
    const has = selected.includes(key);
    onChange(has ? selected.filter(k => k !== key) : [...selected, key]);
  };

  // Pop direction: opp opens downward (it sits near the top of the
  // viewport); me opens upward (it sits in the bottom hand row, so
  // a downward dropdown would land off-screen).
  const dropdownPosStyle = isOpp
    ? { top: 'calc(100% + 4px)' }
    : { bottom: 'calc(100% + 4px)' };

  return (
    <div ref={containerRef} style={{ position: 'relative', alignSelf: 'stretch', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
      <button
        type="button"
        className="pz-debuff-btn"
        onClick={onToggle}
        style={{
          padding: kompakt ? '9px 4px' : '6px 10px',
          fontSize: kompakt ? 14 : 11, fontWeight: 700,
          background: isOpen ? `rgba(${isOpp ? '255,136,68' : '136,204,255'},.18)` : 'rgba(0,0,0,.25)',
          border: `1px solid ${accent}55`,
          color: accent,
          borderRadius: 4, cursor: 'pointer',
          marginLeft: kompakt ? 0 : 8, whiteSpace: 'nowrap',
          width: kompakt ? '100%' : undefined,
        }}
        title={`${isOpp ? 'Opponent' : 'Player'}'s starting debuffs`}>
        {/* ★ v1249: in der schmalen Spalte nur Zeichen und Zahl — das
            Wort stand ohnehin im Tooltip. */}
        {kompakt ? `⚠️ ${selected.length}` : `⚠️ Debuffs (${selected.length})`}
      </button>
      {isOpen && (
        <div style={{
          position: 'absolute',
          right: 0,
          ...dropdownPosStyle,
          width: 270, maxHeight: 320, overflowY: 'auto',
          background: 'rgba(18,16,31,0.97)',
          border: `1px solid ${accent}66`,
          borderRadius: 6,
          padding: '6px 4px',
          zIndex: 10001,
          boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
        }}>
          <div style={{ padding: '4px 8px 6px', fontSize: 10, color: accent, opacity: 0.85, borderBottom: `1px solid ${accent}33`, marginBottom: 4 }}>
            {isOpp ? "Opponent's starting debuffs" : "Your starting debuffs"}
          </div>
          {PLAYER_DEBUFF_REGISTRY.map(d => {
            const checked = selected.includes(d.key);
            return (
              <label key={d.key} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '5px 8px', cursor: 'pointer',
                color: checked ? accent : 'var(--text2)',
                fontSize: 11,
                background: checked ? `rgba(${isOpp ? '255,136,68' : '136,204,255'},.10)` : 'transparent',
                borderRadius: 3,
              }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(d.key)}
                  style={{ accentColor: accent, cursor: 'pointer', flexShrink: 0 }}
                />
                <span>{d.label}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * ── SCHMALE NEBENSPALTE DER HANDLEISTE (v1249, Als Vorgabe 19.9.) ───
 * „Debuffs und Goldanzeige sind separate, viel zu grosse Container
 *  dafuer, wie wenig Inhalt sie haben. Fasse sie in einer Spalte
 *  zusammen und mache diese deutlich schmaler."
 *
 * Vorher zwei nebeneinanderliegende Kaesten mit zusammen rund 260 px:
 * ein Goldfeld mit 64-px-Eingabe, 24-px-Muenze und einem gleich
 * breiten Platzhalter „zum Zentrieren", daneben ein Knopf mit dem
 * Wort „Debuffs". Inhalt sind drei Ziffern und eine Zahl.
 *
 * Jetzt eine Spalte von 64 px: Gold oben, Debuffs darunter. Die rund
 * 200 px, die das freimacht, gehen an die Handkarten — die Reihe ist
 * `flex: 1` und nimmt sie sich von selbst.
 */
function HandNebenspalte({ si, seite, gold, onGold, ...debuffProps }) {
  return (
    <div className="pz-hand-extras">
      <label className="pz-gold-feld" title="Starting Gold (−999 … 999)">
        {/* Negatives Gold ist seit dem Debt-O-Tron-Archetyp ein
            gueltiger Zustand und muss auch im Puzzle einstellbar sein
            (Als Vorgabe 16.8.). Untergrenze −999, Obergrenze 999, und
            die Zahl wird rot, sobald sie unter 0 faellt — dieselbe
            Lesart wie im Spiel.
            ★ v1249: die rote Faerbung war seit jeher tot — der Knoten
            trug ZWEI `style`-Attribute, und das zweite hat das erste
            still ueberschrieben. Jetzt steht alles in einem. */}
        <input className="input" type="number" min="-999" max="999"
          value={gold ?? 0}
          onChange={(e) => onGold(Math.min(999, Math.max(-999, parseInt(e.target.value) || 0)))}
          style={{ caretColor: '#fad54a' }} />
        {/* Die Zahl selbst zeichnet dieses Element in Gold (Verlauf, Kontur, Schiller) — das Feld darunter nimmt nur die Eingabe an */}
        <span className={'pz-gold-zahl pp-gold-zahl' + ((gold ?? 0) < 0 ? ' gold-negative' : '')} aria-hidden="true">{gold ?? 0}</span>
      </label>
      <DebuffSelector side={seite} kompakt {...debuffProps} />
    </div>
  );
}

// ── Counter-Abzeichen im Editor ──────────────────────────────────────
// Das Spielbrett zeigt gesetzte Zaehler als Abzeichen an; der Editor tat
// das bisher fuer KEINEN von ihnen (Als Befund 8.8.). Ohne Anzeige ist
// nicht erkennbar, ob ein Wert wirklich gespeichert wurde.
//
// Gerendert wird eine Spalte statt einzelner absolut positionierter
// Abzeichen: `.head-counter-badge` sitzt fest unten links, mehrere
// Zaehler auf derselben Karte laegen sonst uebereinander.
const PUZZLE_COUNTER_BADGES = [
  { key: 'headCounter',       icon: '🐲', label: 'Head Counters' },
  { key: 'changeCounter',     icon: '🌌', label: 'Change Counters' },
  { key: 'balance',           icon: '⚖️', label: 'Balance Counters' },
  // Fun-Fun Circus: Applause Counter auf beliebigen Creatures.
  { key: 'applause',          icon: '👏', label: 'Applause Counters' },
  { key: 'bunnyBombCounter',  icon: '🧨', label: 'Bomb Counters' },
  // Regeneration (Welle 72): die Stufe, als die der Zauber behandelt wird — als „Lv N" statt „×N".
  { key: 'regenerationLevel', icon: '🌱', label: 'Regeneration Level', stufe: true },
  // Demon Counter (v601) — Horned Demon, Baaliel; spaeter Great Vanguard Demon.
  { key: 'demonCounter',      icon: '😈', label: 'Demon Counters' },
  // Hot Skull Potato (Welle 74): Skull Counter, 100 Schaden je Zähler beim Zünden.
  { key: 'skullCounter',      icon: '💀', label: 'Skull Counters' },
  // Puppets (v707): Luck (Lucky Puppet Laki) / Preserve (Preserving Puppet Vinny).
  { key: 'luck',              icon: '🍀', label: 'Luck Counters', row: 'puppet' },
  { key: 'preserve',          icon: '🔒', label: 'Preserve Counters', row: 'puppet' },
];

// Gate der Puppet-Counter-Editoren (Als Vorgabe 3.9.): Luck (Helden,
// Creatures, Tokens) und Preserve (Creatures, Tokens) sind einstellbar,
// solange der JEWEILIGE Spieler (Besitzer des Ziels) Tri Fecta ODER Tri
// Ad kontrolliert — im Spiel verschwinden die Counter, sobald er keinen
// der beiden mehr hat.
const PUPPET_HERO_NAMES = new Set(['Tri Fecta, the Puppet Master', 'Tri Ad, the Puppet Mistress']);
function puppetsInPlay(players) {
  return (players || []).some(p => (p?.heroes || []).some(h => h?.name && PUPPET_HERO_NAMES.has(h.name)));
}

// Gate des Kopfgeld-Schalters (v904, Vena, the Bounty Huntress): die
// Marke liegt auf einem GEGNERISCHEN Helden, also ist sie nur dann
// authorbar, wenn die ANDERE Seite eine Vena kontrolliert. Gate ueber
// den Heldennamen statt ueber den markierten Helden — sonst liesse sich
// der Ausgangszustand gar nicht erst herstellen.
const VENA_NAME = 'Vena, the Bounty Huntress';
function venaAufSeite(player) {
  return (player?.heroes || []).some(h => h?.name === VENA_NAME);
}

// 23.10. — Stufen je Handkopie (`handLv` / `oppHandLv`, s. PuzzleCreator): Listen parallel zur Hand, null/fehlend = gedruckte Stufe.
const LV_MAX = 99;
function lvEntfernen(lv, idx) { return lv.filter((_, i) => i !== idx); }
function lvEinfuegen(lv, idx) { if (lv.length <= idx) return lv; const n = [...lv]; n.splice(idx, 0, null); return n; }
function lvUmsortieren(lv, von, nach, laenge) {
  const voll = Array.from({ length: laenge }, (_, i) => lv[i] ?? null);
  return window.handMove(voll, von, nach);
}
/** Kartenbild einer Handkopie: mit gewählter Stufe malt der Renderer sie wie in der echten Hand (`?lv=`, grün gesenkt / rot erhöht). */
function cardImageMitStufe(name, lv) {
  const url = cardImageUrl(name);
  const c = window.CARDS_BY_NAME?.[name];
  return url && Number.isInteger(lv) && c && c.level != null && lv !== c.level ? url + '?lv=' + lv : url;
}
/** Für Export/Start: nur setzen, wenn mindestens eine Kopie eine eigene Stufe trägt; sonst fehlt das Feld (ältere Puzzles bleiben bytegleich). */
function lvFuerDaten(lv, hand) {
  if (!lv.some((v, i) => v != null && i < hand.length)) return undefined;
  return hand.map((_, i) => (Number.isInteger(lv[i]) ? lv[i] : null));
}

// ★★ v1143 — Gate des Schalters „Has taken damage this game". Karten,
// die die Schadens-Historie eines Helden lesen (`hero._jeGetroffen`).
// Ein frisches Puzzle hat nie Schaden gesehen; ohne Schalter galt jeder
// Held als unversehrt, und „Forbidden Curse of Aging" war dort immer
// gratis. Sichtbar, sobald eine dieser Karten IRGENDWO im Puzzle liegt.
const SCHADENS_HISTORIE_KARTEN = new Set(['Forbidden Curse of Aging']);
function schadensHistorieImPuzzle(players, hand, oppHand) {
  const trifft = (liste) => (liste || []).some(n => SCHADENS_HISTORIE_KARTEN.has(n));
  if (trifft(hand) || trifft(oppHand)) return true;
  return (players || []).some(p => p && (
    trifft(p.mainDeck) || trifft(p.discardPile) || trifft(p.deletedPile) || trifft(p.creationZone)
    || (p.supportZones || []).some(hz => (hz || []).some(slot => trifft(slot)))
  ));
}

// Gate des Applause-Counter-Editors (Als Vorgabe 12.10.): Applause Counter sind nur dann einstellbar, solange mindestens eine Fun-Fun-Karte auf einer HAND
// oder auf dem BOARD (Support Zones) liegt — sonst sind sie nur lästig. Erkannt über den Archetyp bzw. den Kartentext („Applause Counter"), nicht über Namen; die
// Counter wirken brettweit (Strongman, Elephant, Director), darum zählen beide Seiten.
function funFunImPuzzle(players, hand, oppHand, getCard) {
  const istFunFun = (n) => {
    const c = typeof n === 'string' ? getCard(n) : null;
    return !!c && (/^Fun-Fun/.test(c.archetype || '') || /Applause Counter/.test(c.effectEn || c.effect || ''));
  };
  if ((hand || []).some(istFunFun) || (oppHand || []).some(istFunFun)) return true;
  return (players || []).some(p => p && (p.supportZones || []).some(hz => (hz || []).some(slot => (slot || []).some(istFunFun))));
}

// Gate des Demon-Counter-Editors: jede Karte, deren Text Demon Counter
// nennt (Als Regel 16.8.: lieber Archetyp/Text als Kartenname, damit ein
// spaeterer Verwandter — Great Vanguard Demon — ohne Editor-Umbau geht).
function cardUsesDemonCounters(card) {
  return !!card && typeof card.effect === 'string' && (card.effectEn || card.effect).includes('Demon Counter');
}
const PUZZLE_HERO_COUNTER_BADGES = [
  { key: '_changeCounters',    icon: '🌌', label: 'Change Counters' },
  { key: '_evolutionCounters', icon: '🧬', label: 'Evolution Counters' },
  // Logan, the Investment Monkee (v336). Als Vorgabe: ALLE Zaehler
  // muessen im Editor setzbar sein — ohne Eintrag hier gibt es weder
  // Abzeichen noch Eingabefeld.
  { key: '_investCounters',    icon: '🪙', label: 'Invest Counters' },
  // Serket, Dread of the Desert: Beutemarker (20 Schaden je Marker beim Stich).
  { key: '_preyCounters',      icon: '🦂', label: 'Prey Counters' },
  // Diamond, the Keeper of Peace: Selbstschaden bisher (Aufstieg ab 150).
  { key: '_diamondSelfLoss',   icon: '💎', label: 'Self Damage inflicted' },
  // Puppets (v707): Luck Counter auf dem Helden (Lucky Puppet Laki).
  { key: '_luckCounter',       icon: '🍀', label: 'Luck Counters', row: 'puppet' },
];

/** Feste Abzeichen-Liste + die vom Kartenskript deklarierten Counter (`puzzleCounters`), ohne doppelte Felder. */
function pzBadgeDefs(fest, gen) {
  if (!gen || !gen.length) return fest;
  return [...fest, ...gen.filter(d => !fest.some(f => f.key === d.key)).map(d => ({ key: d.key, icon: d.icon, label: d.label }))];
}
/** Abzeichen, für die das Spiel KEINE Zähler-Plakette hat (Regeneration-Stufe, Diamond …): nur die bleiben als `CounterBadges`; alle Plaketten-Zähler zeigt der Editor genau wie das Spiel. */
function pzOhnePlakette(defs, held) {
  const F = (window.PpFx96Felder && (held ? window.PpFx96Felder.held : window.PpFx96Felder.kreatur)) || {};
  return defs.filter(d => !(d.key in F));
}
function CounterBadges({ source, defs, unten }) {
  if (!source) return null;
  const shown = defs.filter(d => (source[d.key] || 0) > 0);
  if (shown.length === 0) return null;
  return (
    <div className={unten ? 'pz-zaehler-unten' : undefined}
      // HELDEN: die Zähler nehmen den Zeiger an (eigener Text am Cursor, wie im Duell); den Tooltip der Heldenkarte löst der Container zusätzlich aus — beide stehen gleichzeitig da.
      onMouseEnter={unten ? (e) => { const k = e.currentTarget.parentElement?.querySelector('.board-card'); if (k?._ppTip && window._boardTooltipSetter) window._boardTooltipSetter(k._ppTip); } : undefined}
      onMouseLeave={unten ? () => { window._boardTooltipSetter?.(null); } : undefined}
      style={unten ? {
      // HELDEN (wie im Spiel, `.badge-zaehler-unten`): eine Reihe UNTEN mittig, zwischen Figur und HP/ATK — oben rechts verdeckt sie die Figur.
      position: 'absolute', left: 2, right: 2, bottom: 'calc(19px * var(--board-scale))', zIndex: 8,
      display: 'flex', flexFlow: 'row wrap-reverse', alignItems: 'flex-end', justifyContent: 'center', gap: 2,
      pointerEvents: 'none',
    } : {
      // OBEN statt unten: bei Kreaturen sitzt dort die HP-Leiste, die
      // Abzeichen haben sie verdeckt (Als Befund 8.8.). Rechts
      // ausgerichtet, weil die Statusreihe links mittig haengt.
      position: 'absolute', right: 1, top: 2, zIndex: 6,
      display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2,
      pointerEvents: 'none',
    }}>
      {shown.filter(d => !d.row).map(d => (
        <div key={d.key} className="head-counter-badge"
          title={unten ? undefined : `${d.label}: ${source[d.key]}`}
          onMouseEnter={unten ? (e) => window.showGameTooltip?.(e, `${d.label}: ${source[d.key]}`) : undefined}
          onMouseLeave={unten ? () => window.hideGameTooltip?.() : undefined}
          style={{ position: 'static' }}>
          <span className="head-counter-icon">{d.icon}</span>
          {!d.boolean && <span className="head-counter-num">{d.stufe ? 'Lv ' : '×'}{source[d.key]}</span>}
        </div>
      ))}
      {/* v708 (Puppets): Luck/Preserve nebeneinander in EINER Zeile. */}
      {shown.some(d => d.row === 'puppet') && (
        <div className="head-counter-badge" style={{ position: 'static', display: 'flex', gap: 4 }}
          title={unten ? undefined : shown.filter(d => d.row === 'puppet').map(d => `${d.label}: ${source[d.key]}`).join(' · ')}
          onMouseEnter={unten ? (e) => window.showGameTooltip?.(e, shown.filter(d => d.row === 'puppet').map(d => `${d.label}: ${source[d.key]}`).join(' · ')) : undefined}
          onMouseLeave={unten ? () => window.hideGameTooltip?.() : undefined}>
          {shown.filter(d => d.row === 'puppet').map(d => (
            <span key={d.key} style={{ display: 'inline-flex', alignItems: 'center' }}>
              <span className="head-counter-icon">{d.icon}</span>
              <span className="head-counter-num">×{source[d.key]}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Kompakte Kopfzeile des Statistik-Dialogs (Als Vorgabe 12.10.) ─────────────────────────────────────────────────────────────────────────────────────────
// HP und ALLE Counter einer Karte teilen sich EINE umbrechende Zeile statt je eine volle Zeile zu belegen. Zahlenfelder sind genau vier Stellen breit; die Obergrenze
// ist 9999 (`PZ_ZAHL_MAX`). Erklärtexte stehen im Tooltip (`title`), nicht als eigene Zeile darunter.
const PZ_ZAHL_MAX = 9999;
const pzKlemme = (n) => Math.max(0, Math.min(PZ_ZAHL_MAX, n));
/** Ein Zähler als kleines Feld: Beschriftung, darunter − [Zahl] +. `schritt` > 1: die Knöpfe ändern um so viel (Diamond: 30). */
function PzZaehlerFeld({ icon, label, wert, setze, farbe, tip, schritt = 1, onEnter, max = PZ_ZAHL_MAX }) {
  return (
    <div className="pz-feld" title={tip}>
      <span className="pz-feld-label">{icon} {label}</span>
      <div className="pz-feld-zeile">
        <button className="btn pz-feld-knopf" disabled={(wert || 0) <= 0} onClick={() => setze(pzKlemme((wert || 0) - schritt))}>−</button>
        <input className="input pz-zahl" type="number" min={0} max={max} value={wert ?? 0}
          onChange={(e) => { const n = parseInt(e.target.value, 10); setze(Number.isFinite(n) ? Math.min(max, pzKlemme(n)) : 0); }}
          onKeyDown={(e) => e.key === 'Enter' && onEnter && onEnter()} style={{ color: farbe }} />
        <button className="btn pz-feld-knopf" disabled={(wert || 0) >= max} onClick={() => setze(Math.min(max, pzKlemme((wert || 0) + schritt)))}>+</button>
      </div>
    </div>
  );
}

function PuzzleCreator() {
  const { user, setScreen, notify, setBgmMode } = useContext(AppContext);

  // ── Load saved state from localStorage ──
  const loadSaved = () => {
    try {
      const raw = localStorage.getItem('pz-creator-state');
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  };
  const saved = useMemo(loadSaved, []);

  // Normalize saved-state players so any field added after the save was
  // taken (e.g. `sideDeck`) defaults to a safe empty value. Without
  // this, drag-drop helpers that call `pp[key].push(...)` would throw
  // on saves predating the field.
  const normalizePlayer = (raw) => {
    const base = emptyPlayer();
    if (!raw) return base;
    return {
      ...base, ...raw,
      sideDeck: Array.isArray(raw.sideDeck) ? raw.sideDeck : [],
      coolnessStack: Array.isArray(raw.coolnessStack) ? raw.coolnessStack : [],
      creationZone: Array.isArray(raw.creationZone) ? raw.creationZone : [],
    };
  };
  const [players, setPlayers] = useState(
    (saved?.players || []).length === 2
      ? saved.players.map(normalizePlayer)
      : [emptyPlayer(), emptyPlayer()]
  );
  const [areaZones, setAreaZones] = useState(saved?.areaZones || [[], []]);
  // ★ v1202: ANSICHTS-Schalter fuer die Area-Hintergruende (Als Vorgabe
  // 18.9.). Er gehoert bewusst NICHT zum Puzzle: weder `start_puzzle`
  // noch der Export kennen ihn, und im Testkampf zeichnet das echte
  // GameBoard seine Hintergruende unabhaengig davon weiter.
  //
  // Eigener localStorage-Schluessel, NICHT `pz-creator-state`: dieser
  // wird beim RESET geloescht, die Ansichtsvorliebe soll das aber
  // ueberleben. Voreinstellung = an (Paritaet zum Kampfbrett); nur ein
  // ausdrueckliches '0' schaltet ab, damit ein fehlender Eintrag oder
  // gesperrter Speicher nie zu einem leeren Brett fuehrt.
  const [showAreaBgs, setShowAreaBgs] = useState(() => {
    try { return localStorage.getItem(PZ_BG_KEY) !== '0'; } catch (_) { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem(PZ_BG_KEY, showAreaBgs ? '1' : '0'); } catch (_) {}
  }, [showAreaBgs]);
  // Doom Clock: Startzaehler je Seite (Als Vorgabe 5.8.). 0..19 —
  // 20 waere sofortige Niederlage, das ergibt als AUFBAU keinen Sinn.
  const [doomCounters, setDoomCounters] = useState(saved?.doomCounters || [0, 0]);
  // Pyramid of Schemers: gezahlter Preis je Seite (Klick auf die Karte, wie bei der Doom Clock). Server: `puzzleData.pyramidPaid`.
  const [pyramidPaid, setPyramidPaid] = useState(saved?.pyramidPaid || [0, 0]);
  const [pyramidEdit, setPyramidEdit] = useState(null);
  const [hand, setHand] = useState(saved?.hand || []);
  const [oppHand, setOppHand] = useState(saved?.oppHand || []);
  // 23.10. (Al): Level je HANDKOPIE von Hand anpassen (Linksklick auf eine Karte mit Level). Parallel zu `hand` / `oppHand`: `handLv[i]` ist die
  // gewählte Stufe der Karte `hand[i]` oder null/fehlend = gedruckte Stufe. Die Liste darf kürzer sein als die Hand (angehängte Karten haben keinen
  // Eintrag); Entfernen, Umsortieren und Einfügen halten sie über `lvEntfernen` / `lvUmsortieren` / `lvEinfuegen` im Takt. Beim Start gesetzt als
  // `counters.levelSet` der Handinstanz (`createPuzzleGame`, dieselbe absolute Setzung wie beim Inconspicuous Lawn Gnome).
  const [handLv, setHandLv] = useState(saved?.handLv || []);
  const [oppHandLv, setOppHandLv] = useState(saved?.oppHandLv || []);
  const [puzzleName, setPuzzleName] = useState(saved?.puzzleName || '');
  // Per-player starting debuff lists. Each entry is a key from
  // PLAYER_DEBUFF_REGISTRY below; the server applies them at puzzle
  // start (sets the matching player-state flag, tracks any helper
  // instances like Flashbang's deleted-pile sentinel, etc.).
  const [meDebuffs, setMeDebuffs]   = useState(saved?.meDebuffs   || []);
  const [oppDebuffs, setOppDebuffs] = useState(saved?.oppDebuffs  || []);
  const [debuffMenuOpen, setDebuffMenuOpen] = useState(null); // 'me' | 'opp' | null
  // Same shape as the Deck Builder's `filters` state (see app-deckbuilder.jsx
  // line ~110). The puzzle gallery's filter sidebar consumes this directly.
  // Kept independent from the deck builder's state so they don't share a
  // mutable global between the two screens. The sidebar's `name` field is
  // the only name-search surface — there's no separate quick-search input.
  const [puzzleFilters, setPuzzleFilters] = useState({
    name: '', effect: '', cardType: '', subtype: '', doubles: '', archetype: '',
    sa1: '', sa2: '', ss1: '', ss2: '',
    level: '', cost: '', hp: '', atk: '',
  });
  // Collapse the filter sidebar to reclaim its width for a wider card
  // grid (3 → 5 columns), mirroring the deck builder's collapsible filters.
  // Handy quer: die Galerie bekommt den Platz der Filter (5 statt 3 Spalten); ▾ FILTERS klappt sie auf (Als Befund 2.11.).
  const [puzzleFiltersCollapsed, setPuzzleFiltersCollapsed] = useState(() => !!(window.matchMedia && window.matchMedia('(max-height: 500px)').matches));
  // Geometrie des Suchpanels, gespiegelt aus style.css:
  //   .pz-search-panel   width: 580px
  //   .pz-filter-sidebar width: 200px + 1px border-right
  // Der Karten-Tooltip legt sich deckungsgleich ueber die Galerie, also
  // ueber den Bereich RECHTS der Filterspalte.
  const PZ_PANEL_W = 580;
  const PZ_FILTER_W = 201;
  const galleryLeft = puzzleFiltersCollapsed ? 0 : PZ_FILTER_W;
  const [validated, setValidated] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  // ★ v1421 (Als Befund 25.9.): Doom Clock per Linksklick einstellbar —
  // wie jede Counter-Karte. `doomEdit` = { si, wert } (Entwurf bis SAVE).
  const [doomEdit, setDoomEdit] = useState(null);
  // Alliance (v871, Als Vorgabe): Klick auf eine liegende Alliance
  // startet die VERBINDUNGSWAHL statt des Statistik-Dialogs. Der
  // Zustand haelt die Karte, die gerade verbunden wird; Klick auf einen
  // gegnerischen Helden schliesst sie ab, Escape bricht ab.
  const [allianceLink, setAllianceLink] = useState(null);
  /**
   * Alle im Editor gesetzten Allianzen (v872). Quelle ist derselbe
   * Speicher, den der Server beim Laden liest — so zeigt der Editor
   * genau das, was spaeter im Spiel gilt.
   * Form: { userSi, userHi, slot, allySi, allyHi, userName }
   */
  const allianceLinks = useMemo(() => {
    const out = [];
    for (let si = 0; si < players.length; si++) {
      const p = players[si];
      for (let hi = 0; hi < (p.supportZones || []).length; hi++) {
        for (let z = 0; z < (p.supportZones[hi] || []).length; z++) {
          if (!(p.supportZones[hi][z] || []).includes('Alliance')) continue;
          const cs = p._creatureStatuses?.[hi + '-' + z];
          if (!cs || cs.allyOwner == null || cs.allyHeroIdx == null) continue;
          out.push({
            userSi: si, userHi: hi, slot: z,
            allySi: cs.allyOwner, allyHi: cs.allyHeroIdx,
            userName: p.heroes?.[hi]?.name || 'its user',
          });
        }
      }
    }
    return out;
  }, [players]);
  /**
   * Hook-Up Haunting (Soulmates): die im Editor gesetzte Verbindung — gespeichert an der Creature (`_creatureStatuses[hi-slot].soulmates`),
   * vom Server beim Laden in `gs.soulmates` übernommen. Wie im Spiel zählt nur die ERSTE (einmal pro Spiel). Form: [{ si, hi, partner }] je Held.
   */
  const soulmateLinks = useMemo(() => {
    for (let si = 0; si < players.length; si++) {
      const p = players[si];
      for (let hi = 0; hi < (p.supportZones || []).length; hi++) {
        for (let z = 0; z < (p.supportZones[hi] || []).length; z++) {
          if (!(p.supportZones[hi][z] || []).includes('Hook-Up Haunting')) continue;
          const sm = p._creatureStatuses?.[hi + '-' + z]?.soulmates;
          const A = sm?.a, B = sm?.b;
          const hA = A && players[A.owner]?.heroes?.[A.heroIdx], hB = B && players[B.owner]?.heroes?.[B.heroIdx];
          if (!hA?.name || !hB?.name || A.owner === B.owner) continue;
          return [
            { si: A.owner, hi: A.heroIdx, partner: hB.name },
            { si: B.owner, hi: B.heroIdx, partner: hA.name },
          ];
        }
      }
    }
    return [];
  }, [players]);
  const [editHp, setEditHp] = useState('');
  const [editMaxHp, setEditMaxHp] = useState('');
  const [editAtk, setEditAtk] = useState('');
  // Skins: Held-Skin für das Puzzle (nur freigeschaltete; wird beim Export/Test serverseitig geprüft).
  const [editSkin, setEditSkin] = useState('');
  const [skinWahl, setSkinWahl] = useState(false);   // Skin-Galerie über dem Bearbeiten-Fenster offen?
  const [ownedSkinIds, setOwnedSkinIds] = useState([]);
  useEffect(() => { api('/shop/owned').then(d => setOwnedSkinIds(d.owned?.skin || [])).catch(() => {}); }, []);
  const [dragCardName, setDragCardName] = useState(null);
  const [dragHandIdx, setDragHandIdx] = useState(null);
  /**
   * ★ 28.8. (Als Vorgabe): Umsortieren per Drag/Drop im Editor.
   *
   * Der Editor kannte bisher nur „Karte irgendwo ablegen" —
   * `handleHandDrop` haengte sie hinten an, und ein Zug innerhalb der
   * eigenen Hand war ausdruecklich ein No-op. Fuer das Umsortieren
   * braucht es dieselben drei Dinge wie im Spiel: eine Zielposition,
   * eine sichtbare Luecke und das Verstecken des Originals.
   *
   * `{ zone: 'hand'|'creation', idx }` — die Luecke gehoert immer zu
   * genau einer Haelfte, und ein Wechsel zwischen beiden ist
   * ausgeschlossen (Als Regel 28.8.).
   */
  const [dropGap, setDropGapRaw] = useState(null);
  // ★ Ruckel-Fix (Als Verdacht 6.10.): `dragover` feuert im Takt der
  // Maus, und jeder Aufruf legte ein NEUES `{ zone, idx }` an — React
  // sieht darin nie „unveraendert" und rendert den ganzen Editor
  // (Galerie, beide Haende, alle Zonen) bei JEDEM Ereignis neu, auch
  // wenn die Luecke gar nicht gesprungen ist. Der Setter vergleicht
  // deshalb am Inhalt und rennt nur bei einer echten Aenderung los.
  // Der Ref haelt zugleich den aktuellen Wert fuer den Neigungs-Horcher
  // (siehe unten) — der laeuft synchron NACH React und darf nicht auf
  // den naechsten Render warten.
  const dropGapRef = useRef(null);
  const setDropGap = useCallback((neu) => {
    const alt = dropGapRef.current;
    if (alt === neu || (alt && neu && alt.zone === neu.zone && alt.idx === neu.idx)) return;
    dropGapRef.current = neu;
    setDropGapRaw(neu);
  }, []);
  /**
   * ★ 28.8., Als Fehlerbericht: „jetzt kann ich Karten gar nicht mehr
   * draggen".
   *
   * Ursache: das Verstecken der gezogenen Karte lief im SELBEN Tick
   * wie `dragstart`. Bei HTML5-Drag nimmt der Browser sein Ziehbild
   * unmittelbar nach dem Ereignis vom Quellelement — kollabiert das
   * vorher auf Breite 0, bricht er den Zug ab. Im Spiel faellt das
   * nicht auf, weil dort ein eigener Maus-Zug laeuft und gar kein
   * HTML5-Drag.
   *
   * Deshalb ein eigener Merker, der erst im naechsten Tick gesetzt
   * wird: `dragstart` ist dann durch, das Ziehbild steht, und das
   * Original darf verschwinden.
   */
  const [ziehLaeuft, setZiehLaeuft] = useState(false);

  const [dragHandSource, setDragHandSource] = useState(null); // 'hand' or 'oppHand'
  const [dragSource, setDragSource] = useState(null);
  // ★ Ruckel-Fix (Als Verdacht 6.10., Messung: ein Zonenwechsel kostete
  // einen Voll-Render des ganzen Editors — rund 1400 Elemente, Galerie
  // und beide Haende eingeschlossen). Das Leuchten der Ablagezone ist
  // reine Optik und steuert nichts, also kein State mehr: ein Ref
  // merkt sich die Zone, und das Attribut `data-pz-ziel-an` wandert
  // direkt am DOM von der alten zur neuen. Das Aussehen steht in
  // style.css (`[data-pz-ziel-an]`); jede Zone sagt dort selbst, wie sie
  // leuchtet (`data-pz-glow`) und unter welcher Kennung sie gemeint ist
  // (`data-pz-ziel`; Brettzonen nehmen ihr `data-pz-zone`).
  // Der Name bleibt, damit die rund 40 Aufrufer unveraendert laufen.
  const dragOverZoneRef = useRef(null);
  const setDragOverZone = useCallback((key) => {
    const neu = key || null;
    if (dragOverZoneRef.current === neu) return;
    dragOverZoneRef.current = neu;
    for (const el of document.querySelectorAll('[data-pz-ziel-an]')) el.removeAttribute('data-pz-ziel-an');
    if (neu == null) return;
    for (const el of document.querySelectorAll(`[data-pz-zone="${neu}"], [data-pz-ziel~="${neu}"]`)) {
      el.setAttribute('data-pz-ziel-an', '');
    }
  }, []);
  const [viewPile, setViewPile] = useState(null);
  // Suchtext der Stapel-Ansicht (Als Vorgabe 17.8.: die Deck-Ansicht im
  // Puzzle-Mode hatte keine Suchleiste). Wird beim Oeffnen/Schliessen
  // zurueckgesetzt, damit ein alter Filter nicht die naechste Ansicht
  // leer aussehen laesst.
  const [pileSuche, setPileSuche] = useState('');
  const boardWrapRef = useRef(null);
  // ★ v1452: die jeweils aktuelle `magnetZiel` (siehe dort) — die
  // Touch-Griffe sind Callbacks ohne passende Abhaengigkeiten und
  // lesen sie deshalb ueber den Ref, nicht aus ihrem Closure.
  const magnetZielRef = useRef(null);
  const dragEntityData = useRef(null);
  const searchResultsRef = useRef(null);
  const customScrollRef = useRef(null);
  const scrollThumbRef = useRef(null);
  const scrollDragRef = useRef(null);
  const [removePopupPos, setRemovePopupPos] = useState(null);

  // ── Mobile tap-to-place (alternative to drag/drop) ──
  const [mobileSelected, setMobileSelected] = useState(null); // { cardName, handIdx, handSource }
  const isTouchDevice = 'ontouchstart' in window;
  const touchStartRef = useRef(null);
  // (Doppeltipp-Erkennung seit v838 zentral in app-shared — „DOPPELTIPP = RECHTSKLICK".)

  // Filtered card search results. Declared up here (before the scrollbar
  // effect below depends on it) so it's initialized when that effect's
  // dependency array is evaluated during render — otherwise referencing it
  // later triggers a temporal-dead-zone error.
  // ★ v1166: wie im Deck-Builder — erst alle uebrigen Filter, dann die
  // Doppelschulen-Option (`doppelFilterAnwenden`).
  const searchBasis = useMemo(() => {
    let result = window.AVAILABLE_CARDS || [];
    // Sidebar filter set — mirrors the deck builder's filter pipeline.
    const f = puzzleFilters;
    if (f.name) result = result.filter(c => window.namePasst(c.name, f.name));
    if (f.effect) result = result.filter(c => window.effektTextPasst(c, f.effect));   // jedes Wort, beliebige Reihenfolge
    if (f.cardType) result = result.filter(c => c.cardType === f.cardType);
    if (f.subtype) result = result.filter(c => c.subtype === f.subtype);
    if (f.archetype) result = result.filter(c => c.archetype === f.archetype || c.archetype2 === f.archetype);
    // v1443: beide Wahlen zusammen, Zone egal, doppelt gewaehlt = doppelt noetig.
    if (f.sa1 || f.sa2) result = result.filter(c => matchesStartingAbilities(c, f.sa1, f.sa2));
    if (f.ss1) result = result.filter(c => c.spellSchool1 === f.ss1 || c.spellSchool2 === f.ss1);
    if (f.ss2) result = result.filter(c => c.spellSchool1 === f.ss2 || c.spellSchool2 === f.ss2);
    if (f.level !== '') result = result.filter(c => c.level != null && c.level === parseInt(f.level));
    if (f.cost !== '') result = result.filter(c => c.cost != null && c.cost === parseInt(f.cost));
    if (f.hp !== '') result = result.filter(c => c.hp != null && c.hp === parseInt(f.hp));
    if (f.atk !== '') result = result.filter(c => c.atk != null && c.atk === parseInt(f.atk));
    return result;
  }, [puzzleFilters]);

  const doppelMoeglich = useMemo(() => window.doppelFilterMoeglich(searchBasis), [searchBasis]);
  const searchResults = useMemo(
    () => window.doppelFilterAnwenden(searchBasis, puzzleFilters.doubles),
    [searchBasis, puzzleFilters.doubles]);

  // ── Sichtfenster der Galerie (Fix 16.8., Als Bericht) ──────────────
  //
  //  Der Deck-Builder blaettert (20-40 Karten je Seite) und ist deshalb
  //  fluessig; diese Galerie hat frueher IMMER die volle Trefferliste
  //  gerendert. Ohne Filter sind das rund 1400 Zellen mit je einem
  //  <img> — daher die lange Ladezeit beim Betreten. Und weil beim
  //  Tippen die ganze Liste neu aufgebaut wird, war jeder Tastendruck
  //  ein Massen-Mount: „KYLI" ruecktwaerts zu loeschen laesst die Liste
  //  von einer Handvoll auf Hunderte wachsen — genau ab dem Y, wie Al
  //  beobachtet hat.
  //
  //  Statt Blaetterei (das waere ein UX-Bruch — die Galerie ist bewusst
  //  eine durchgehende Scrollflaeche) waechst das Fenster beim Scrollen
  //  nach. Es wird zurueckgesetzt, sobald sich die Filter aendern.
  const [shownCount, setShownCount] = useState(GALLERY_PAGE);
  useEffect(() => {
    setShownCount(GALLERY_PAGE);
    // Beim Filterwechsel nach oben — sonst haengt man im Nichts, wenn
    // die neue Trefferliste kuerzer ist als die Scrollposition.
    if (searchResultsRef.current) searchResultsRef.current.scrollTop = 0;
  }, [puzzleFilters]);
  const visibleResults = useMemo(
    () => (shownCount >= searchResults.length ? searchResults : searchResults.slice(0, shownCount)),
    [searchResults, shownCount],
  );
  // ★ 4.9. (Als Befund): Galerie aendert sich unter dem ruhenden Cursor →
  // Tooltip der Karte zeigen, die JETZT dort liegt, sonst ausblenden.
  const lastMouseRef = useRef({ x: -1, y: -1 });
  useEffect(() => {
    const onMove = (e) => { lastMouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);
  useEffect(() => {
    if (isTouchDevice) return;
    const { x, y } = lastMouseRef.current;
    if (x < 0) return;
    const raf = requestAnimationFrame(() => {
      const under = document.elementFromPoint(x, y);
      const el = under ? under.closest('.pz-search-card[data-card-name]') : null;
      if (el) {
        const c = getCard(el.dataset.cardName);
        if (c) showTooltip(c, 'right'); else hideTooltip();
      } else {
        hideTooltip();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [visibleResults.map(c => c.name).join('|')]);
  /** Naehert sich das Ende, das Fenster vergroessern. */
  const growGalleryIfNeeded = useCallback(() => {
    const el = searchResultsRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - GALLERY_GROW_MARGIN) {
      setShownCount(prev => (prev >= searchResults.length ? prev : prev + GALLERY_PAGE));
    }
  }, [searchResults.length]);

  // ── Custom scrollbar for mobile (CSS scrollbars aren't touch-interactive) ──
  const updateScrollThumb = useCallback(() => {
    const el = searchResultsRef.current;
    const thumb = scrollThumbRef.current;
    const track = customScrollRef.current;
    if (!el || !thumb || !track) return;
    const ratio = el.clientHeight / el.scrollHeight;
    if (ratio >= 1) { track.style.display = 'none'; return; }
    track.style.display = '';
    const trackH = track.clientHeight;
    const thumbH = Math.max(40, trackH * ratio);
    const scrollRatio = el.scrollTop / (el.scrollHeight - el.clientHeight);
    thumb.style.height = thumbH + 'px';
    thumb.style.top = (scrollRatio * (trackH - thumbH)) + 'px';
  }, []);

  useEffect(() => {
    const el = searchResultsRef.current;
    if (!el) return;
    const onScroll = () => { updateScrollThumb(); growGalleryIfNeeded(); };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    onScroll();   // fuellt nach, wenn das Fenster hoeher ist als die erste Ladung
    return () => { el.removeEventListener('scroll', onScroll); ro.disconnect(); };
  }, [updateScrollThumb, growGalleryIfNeeded, searchResults]);

  const scrollTrackTouch = useCallback((e) => {
    e.stopPropagation();
    const el = searchResultsRef.current;
    const track = customScrollRef.current;
    if (!el || !track) return;
    const t = e.touches[0];
    const trackRect = track.getBoundingClientRect();
    const ratio = (t.clientY - trackRect.top) / trackRect.height;
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight);
  }, []);

  const scrollThumbTouchStart = useCallback((e) => {
    e.stopPropagation();
    const el = searchResultsRef.current;
    const track = customScrollRef.current;
    if (!el || !track) return;
    const t = e.touches[0];
    scrollDragRef.current = { startY: t.clientY, startScroll: el.scrollTop, trackH: track.clientHeight, thumbH: scrollThumbRef.current?.clientHeight || 40 };
  }, []);

  const scrollThumbTouchMove = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const d = scrollDragRef.current;
    const el = searchResultsRef.current;
    if (!d || !el) return;
    const t = e.touches[0];
    const dy = t.clientY - d.startY;
    const scrollRange = el.scrollHeight - el.clientHeight;
    const trackRange = d.trackH - d.thumbH;
    if (trackRange <= 0) return;
    el.scrollTop = d.startScroll + (dy / trackRange) * scrollRange;
  }, []);

  const scrollThumbTouchEnd = useCallback((e) => {
    e.stopPropagation();
    scrollDragRef.current = null;
  }, []);

  // Measure selected card's viewport position after render
  useLayoutEffect(() => {
    if (!mobileSelected) { setRemovePopupPos(null); return; }
    const handEl = document.querySelector(
      mobileSelected.handSource === 'oppHand' ? '.pz-hand-opp' : '.pz-hand:not(.pz-hand-opp)'
    );
    if (!handEl) { setRemovePopupPos(null); return; }
    const cards = handEl.querySelectorAll('.pz-hand-card');
    const card = cards[mobileSelected.handIdx];
    if (!card) { setRemovePopupPos(null); return; }
    const cardRect = card.getBoundingClientRect();
    const isOpp = mobileSelected.handSource === 'oppHand';
    setRemovePopupPos({
      left: cardRect.left + cardRect.width / 2,
      top: isOpp ? cardRect.bottom + 4 : cardRect.top - 4,
      isOpp,
    });
  }, [mobileSelected]);
  // Reliable mobile tap: tracks touch start position, only fires on short taps without movement
  const mobileTapHandlers = useCallback((onTap) => {
    if (!isTouchDevice) return {};
    return {
      onTouchStart: (e) => { const t = e.touches[0]; touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() }; },
      onTouchEnd: (e) => {
        const start = touchStartRef.current;
        if (!start) return;
        touchStartRef.current = null;
        const t = e.changedTouches[0];
        const dx = Math.abs(t.clientX - start.x), dy = Math.abs(t.clientY - start.y);
        if (dx < 15 && dy < 15 && Date.now() - start.time < 400) {
          e.preventDefault(); // prevent click from also firing
          onTap();
        }
      },
    };
  }, [isTouchDevice]);

  // ── Touch drag system (mobile) ──
  const touchDragRef = useRef(null); // { cardName, handIdx, handSource, source, ghost }
  const touchDragStart = useCallback((cardName, handIdx, handSource, sourceZone, e) => {
    if (!isTouchDevice) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
    touchDragRef.current = { cardName, handIdx, handSource, sourceZone, startX: t.clientX, startY: t.clientY, dragging: false, ghost: null };
  }, [isTouchDevice]);

  const touchDragMove = useCallback((e) => {
    const td = touchDragRef.current;
    if (!td) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - td.startX), dy = Math.abs(t.clientY - td.startY);
    // Start dragging after 12px movement threshold
    if (!td.dragging && (dx > 12 || dy > 12)) {
      td.dragging = true;
      touchStartRef.current = null; // cancel tap
      setMobileSelected(null);
      // Create ghost
      const ghost = document.createElement('div');
      ghost.className = 'pz-touch-drag-ghost';
      const img = cardImageUrl(td.cardName);
      const _esc = (v) => String(v == null ? '' : v).replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
      ghost.innerHTML = img ? `<img src="${_esc(img)}" style="width:100%;height:100%;object-fit:cover;border-radius:3px;" />` : `<span style="font-size:8px;color:#fff;">${_esc(td.cardName)}</span>`;
      document.body.appendChild(ghost);
      td.ghost = ghost;
      setDragCardName(td.cardName);
      // Wie beim Ziehen mit der Maus: die Quellkarte in ihrer Zone ist unsichtbar (`data-pz-gezogen`). Kein Klang beim Anheben.
      if (td.sourceZone) { setDragSource(td.sourceZone); setZiehLaeuft(true); }
    }
    if (td.dragging) {
      e.preventDefault(); // prevent scroll while dragging
      // ★ v1236: mittig unter dem Finger — gemessen statt fest (30/42
      // stammte aus der Zeit, als das Ziehbild 60x84 gross war).
      td.ghost.style.left = (t.clientX - td.ghost.offsetWidth / 2) + 'px';
      td.ghost.style.top = (t.clientY - td.ghost.offsetHeight / 2) + 'px';
      // Highlight zone under finger
      td.ghost.style.display = 'none';
      const el = document.elementFromPoint(t.clientX, t.clientY);
      td.ghost.style.display = '';
      // ★ v1452: Brettzonen magnetisch, wie beim Ziehen mit der Maus.
      const handEl = el?.closest('[data-pz-hand]');
      const zoneKey = handEl
        ? 'hand:' + handEl.dataset.pzHand
        : magnetZielRef.current?.(t.clientX, t.clientY, td.cardName, el);
      setDragOverZone(zoneKey || null);
    }
  }, []);

  const touchDragEnd = useCallback((e) => {
    const td = touchDragRef.current;
    touchDragRef.current = null;
    if (!td?.dragging) return;
    if (td.ghost) { td.ghost.remove(); td.ghost = null; }
    setDragCardName(null);
    setDragOverZone(null);
    if (td.sourceZone) { setDragSource(null); setZiehLaeuft(false); }
    const t = e.changedTouches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY);
    const handEl = el?.closest('[data-pz-hand]');
    // Loslassen klingt wie bei den Handkarten (`reorder`) — ausser beim Ablegen in eine Hand, die ihren eigenen Klang spielt (`draw`, siehe unten).
    if (!(handEl && !(td.handSource === handEl.dataset.pzHand && td.handIdx != null))) window.playCardDragSFX?.('reorder');
    // ★ v1452: die Zone kommt aus der magnetischen Suche — sie liefert
    // nur Zonen, die die Karte annehmen (mit dem AKTUELLEN Brett; der
    // Callback hier sieht wegen seiner Abhaengigkeiten sonst nur einen
    // alten Stand).
    const zoneKey = handEl ? null : magnetZielRef.current?.(t.clientX, t.clientY, td.cardName, el);
    if (zoneKey) {
      const [si, zt, hi, slot] = zoneKey.split('-');
      const siN = parseInt(si), hiN = parseInt(hi), slotN = parseInt(slot);
      // Same-zone drop → no-op (don't wipe ability/support zones, no SFX).
      if (td.sourceZone && td.sourceZone.zt === zt && td.sourceZone.si === siN && td.sourceZone.hi === hiN && td.sourceZone.slot === slotN) return;
      // Remove from source
      if (td.handIdx != null) { if (td.handSource === 'oppHand') removeFromOppHand(td.handIdx); else removeFromHand(td.handIdx); }
      if (td.sourceZone) clearZone(td.sourceZone.zt, td.sourceZone.si, td.sourceZone.hi, td.sourceZone.slot);
      // Place
      if (zt === 'hero') placeHero(td.cardName, siN, hiN);
      else if (zt === 'ability') placeAbility(td.cardName, siN, hiN, slotN, td.sourceZone || null);
      else if (zt === 'support') placeSupport(td.cardName, siN, hiN, slotN);
      else if (zt === 'surprise') placeSurprise(td.cardName, siN, hiN);
      else if (zt === 'area') placeArea(td.cardName, siN);
      else if (zt === 'permanent') placePermanent(td.cardName, siN);
    } else if (handEl) {
      const handType = handEl.dataset.pzHand;
      // Dropping back on the same hand it came from → do nothing
      if (td.handSource === handType && td.handIdx != null) return;
      // Remove from source hand or zone
      if (td.handIdx != null) { if (td.handSource === 'oppHand') removeFromOppHand(td.handIdx); else removeFromHand(td.handIdx); }
      if (td.sourceZone) clearZone(td.sourceZone.zt, td.sourceZone.si, td.sourceZone.hi, td.sourceZone.slot);
      // Add to target hand
      if (handType === 'hand') addToHand({ name: td.cardName });
      else if (handType === 'oppHand') addToOppHand({ name: td.cardName });
      if (window.playSFX) window.playSFX('draw');
    }
  }, [canDrop, clearZone, removeFromHand, removeFromOppHand, placeHero, placeAbility, placeSupport, placeSurprise, placeArea, placePermanent, addToHand, addToOppHand]);

  // ── Puzzle Battle State ──
  const [puzzleGameState, setPuzzleGameState] = useState(null);
  const puzzleRoomRef = useRef(null); // stores roomId during puzzle battle

  // ★ v1206: EINSCHLAG BEIM PLATZIEREN, auch im Editor (Als Vorgabe
  // 18.9.: „im Puzzle-Editor UND im laufenden Spiel"). Gleiche Bauform
  // wie im Kampf: Belegung vergleichen, auf jedem neu belegten Platz
  // den Effekt spielen. Der erste Lauf setzt nur die Grundlinie —
  // sonst knallt beim Oeffnen eines gespeicherten Aufbaus das ganze
  // Brett auf einmal.
  const pzBelegungRef = useRef(null);
  useEffect(() => {
    const neuBelegt = pzZonenBelegung(players, areaZones);
    const alt = pzBelegungRef.current;
    pzBelegungRef.current = neuBelegt;
    if (!alt) return;
    const einschlaege = [];
    for (const [schluessel, wert] of neuBelegt) {
      if (alt.get(schluessel) === wert) continue;
      const sel = schluessel.startsWith('perm|')
        ? `[data-pz-perm="${schluessel.slice(5)}"]`
        : `[data-pz-zone="${schluessel}"]`;
      const name = String(wert).includes('|') ? String(wert).split('|').slice(1).join('|') : wert;
      const stil = window.zoneLandStyle?.(name) || {};
      einschlaege.push({ selector: sel, key: 'pz:' + schluessel, color: stil.color, variant: stil.variant });
    }
    window.spawnZoneLandFxBatch?.(einschlaege);
  }, [players, areaZones]);

  // ★ ZUR PLATZIERUNG: steht VOR dem Zieh-Effekt, weil dessen
  // Abhaengigkeitsliste ihn nennt. Weiter unten waere sie beim Rendern
  // `undefined` — `transform-block-scoping` macht aus dem `const` ein
  // hochgezogenes `var` (dieselbe Falle wie in v1210 und v1217).
  // ★★ v1230 (Als Befund 18.9.: „nach dem Drop wird die Karte an dem
  // Index, den zuvor die bewegte Karte hatte, kurz groesser").
  //
  // Das ist eingefrorenes `:hover`. Waehrend eines HTML5-Zuges schickt
  // der Browser KEINE Mausbewegungen — der Hover-Zustand bleibt auf dem
  // Knoten stehen, ueber dem der Zeiger beim Aufnehmen stand, also auf
  // dem Platz der GEZOGENEN Karte. Nach dem Ablegen sitzt dort eine
  // andere Karte (die Plaetze sind positionsgebunden), und im selben
  // Augenblick faellt der Zieh-Riegel — die falsche Karte poppt auf.
  // Im Duell tritt es nicht auf: der eigene Maus-Zug schickt laufend
  // Bewegungen, der Hover-Zustand ist dort also aktuell.
  //
  // Deshalb wird der Riegel erst mit der NAECHSTEN echten Mausbewegung
  // geloest — dann hat der Browser den Hover neu bewertet. Die Frist
  // ist nur der Notnagel fuer den Fall, dass der Zeiger stehen bleibt.
  const riegelLoeser = useRef(null);
  // ★★ Fehlerbericht 6.10.: „Handkarten lassen sich nicht draggen — genau
  // dann nicht, wenn eine Karte links der gewollten ueber dem Zeiger
  // liegt." Gemessen (Chromium, Zaehlung nach jedem Teilschritt des
  // `dragstart`): die Quellkarte liegt bis zum Setzen des Riegels unter
  // dem Druckpunkt — und danach nicht mehr.
  //
  // Ursache: Der Riegel schaltet das Aufpoppen aus
  // (`:not([data-pp-dragging]) … :hover`). Eine gehoverte Karte ist 1,42x
  // gross und `z-index: 60`; in einer vollen Hand deckt sie die Streifen
  // ihrer linken Nachbarn ab. Faellt sie beim Setzen des Riegels in die
  // Ruhelage zurueck, liegt unter dem Druckpunkt die NACHBARIN. Und
  // Chromium prueft nach dem `dragstart`-Ereignis, ob die gezogene Karte
  // noch unter dem Druckpunkt liegt — wenn nicht, bricht es den Zug sofort
  // ab (`dragend` unmittelbar nach `dragstart`): die Karte bleibt liegen.
  //
  // Dieselbe Falle wie beim Verstecken der Quellkarte (siehe `ziehLaeuft`),
  // und dieselbe Loesung: erst im NAECHSTEN Tick, wenn die Pruefung durch
  // ist. Bestand seit v1215; im Duell gibt es kein HTML5-Drag, dort tritt
  // es nicht auf.
  const riegelTimer = useRef(null);
  const riegelSpaeter = useCallback(() => {
    clearTimeout(riegelTimer.current);
    riegelTimer.current = setTimeout(() => {
      riegelTimer.current = null;
      window.setHandDragFlag?.(true);
    }, 0);
  }, []);
  const ziehRiegelLoesen = useCallback(() => {
    // Ein noch ausstehendes Setzen darf einen schon beendeten Zug nicht
    // nachtraeglich verriegeln.
    clearTimeout(riegelTimer.current);
    riegelTimer.current = null;
    if (riegelLoeser.current) riegelLoeser.current();
    let erledigt = false;
    const aus = () => {
      if (erledigt) return;
      erledigt = true;
      document.removeEventListener('mousemove', aus);
      document.removeEventListener('touchstart', aus);
      riegelLoeser.current = null;
      window.setHandDragFlag?.(false);
    };
    // ★★ v1231: KEINE Uhr mehr. Eine Frist loest den Riegel irgendwann
    // von selbst — und wenn der Zeiger bis dahin stillsteht, ist der
    // Hover immer noch auf dem alten Platz eingefroren, die falsche
    // Karte poppt also nur spaeter auf. Bleibt der Zeiger liegen,
    // bleibt der Riegel eben stehen: sichtbar ist das nicht, denn ohne
    // Bewegung gibt es auch nichts hervorzuheben. Die naechste
    // Bewegung loest beides zugleich.
    document.addEventListener('mousemove', aus);
    document.addEventListener('touchstart', aus);
    riegelLoeser.current = aus;
  }, []);

  // ★ v1211: NEIGUNG WAEHREND JEDES ZUGES (Als Vorgabe 18.9.). Der
  // Zeiger wandert beim Ziehen ueber das ganze Fenster — ein Horcher
  // am Dokument bekommt das mit, egal ueber welchem Ziel er gerade
  // steht. Nur waehrend eines laufenden Zuges angehaengt, danach
  // wieder ab; das Aufraeumen stellt die Hand gleich mit zurueck.
  // ★ v1212 (Als Befund 18.9.: „im Puzzle-Mode werden BEIDE Haende
  // gedreht"): Der Editor hat VIER Kartenreihen — eigene Hand,
  // Gegnerhand und je eine Creation Zone. Gedreht wird genau die, aus
  // der die gezogene Karte stammt; kommt sie aus der Galerie oder von
  // einer Brettzone, neigt sich gar keine.
  useEffect(() => {
    const alle = () => document.querySelectorAll('.pz-hand-card');
    const reihe = PZ_HAND_REIHEN[dragHandSource];
    // ★ v1214: Klasse fuer den Hover-Riegel (siehe style.css). Sie
    // haengt am ZUG, nicht an der Reihe — auch wer aus der Galerie
    // zieht, soll die Hand nicht aufpoppen lassen.
    //
    // ★★ v1231 (Als Befund, zweiter Anlauf: „hat es leider nicht
    // gefixt"). Hier stand vorher `setHandDragFlag(dragCardName !=
    // null)` — also auch das LOESEN. Endet ein Zug, laeuft erst die
    // Aufraeumfunktion (die den Riegel verzoegert loesen will) und
    // unmittelbar danach dieser Rumpf mit `false`. Meine Verzoegerung
    // aus v1230 war damit wirkungslos: der Riegel fiel wie zuvor im
    // selben Augenblick, in dem der Hover noch auf dem Platz der
    // gezogenen Karte eingefroren war.
    //
    // Gesetzt wird hier deshalb nur noch — geloest ausschliesslich
    // ueber `ziehRiegelLoesen`.
    if (dragCardName != null) riegelSpaeter();
    if (dragCardName == null || !reihe) { window.clearHandTilt?.(alle()); return undefined; }
    const auf = (e) => {
      const x = e.clientX != null ? e.clientX
        : (e.touches && e.touches[0] ? e.touches[0].clientX : null);
      if (x == null) return;
      // ★ Wie im Duell (app-board, v1217): beim Umsortieren treibt die
      // LUECKE die Neigung, nicht die Mausmessung. Die Luecke verschiebt
      // die Plaetze um eine Kartenbreite; wer deren Mitte misst, bekommt
      // eine Rueckkopplung, und die Karten neben dem Zeiger zittern.
      // Der Index steht im Anzeigeraum (gezogene Karte steckt noch in
      // der Reihe) — dieselbe Umrechnung wie `gapPos` beim Rendern.
      const luecke = dropGapRef.current;
      const gapIndex = (luecke && luecke.zone === dragHandSource && dragHandIdx != null)
        ? (luecke.idx >= dragHandIdx ? luecke.idx + 1 : luecke.idx)
        : undefined;
      window.applyHandTilt?.(document.querySelectorAll(reihe), x, { gapIndex });
    };
    document.addEventListener('dragover', auf);
    document.addEventListener('touchmove', auf, { passive: true });
    return () => {
      document.removeEventListener('dragover', auf);
      document.removeEventListener('touchmove', auf);
      // ★ v1230: nicht sofort — siehe `ziehRiegelLoesen`.
      ziehRiegelLoesen();
      window.clearHandTilt?.(alle());
    };
  }, [dragCardName, dragHandSource, dragHandIdx, ziehRiegelLoesen, riegelSpaeter]);

  // ★ Als Befund 1.12.: „Ziehe ich eine Karte von der Hand oder vom Brett zu weit nach rechts, verkleinert sich der Hand-Container;
  // zurück nach links normalisiert er sich." Ursache: der eingebaute Drag-Autoscroll des Browsers. Bei einem HTML5-Zug scrollt er
  // den Scroll-Kasten der QUELLE (`.pz-board-wrap`, darin Brett UND beide Handleisten), sobald der Zeiger in dessen Randstreifen
  // kommt — das Brett samt Leisten rutschte seitlich weg (aus der Galerie nicht, die ist ein eigener Scroll-Kasten). Während
  // eines Zuges bleibt der Scrollstand des Bretts deshalb fest: jeder Bildlauf wird sofort auf den Stand vom Zugbeginn
  // zurückgesetzt. Der Zug selbst (Ziehbild, Ablageziele) ist davon unberührt.
  useEffect(() => {
    if (dragCardName == null) return undefined;
    const wrap = boardWrapRef.current;
    if (!wrap) return undefined;
    const sl = wrap.scrollLeft, st = wrap.scrollTop;
    const halten = () => {
      if (wrap.scrollLeft !== sl) wrap.scrollLeft = sl;
      if (wrap.scrollTop !== st) wrap.scrollTop = st;
    };
    wrap.addEventListener('scroll', halten, { passive: true });
    return () => wrap.removeEventListener('scroll', halten);
  }, [dragCardName]);

  // ── Auto-save state to localStorage on every change ──
  useEffect(() => {
    try { localStorage.setItem('pz-creator-state', JSON.stringify({ players, areaZones, doomCounters, pyramidPaid, hand, oppHand, handLv, oppHandLv, puzzleName, meDebuffs, oppDebuffs })); } catch (_) {}
  }, [players, areaZones, doomCounters, pyramidPaid, hand, oppHand, handLv, oppHandLv, puzzleName, meDebuffs, oppDebuffs]);

  const puzzleIgnoreRef = useRef(false); // true after leaving — blocks inflight game_state updates

  // ── Musik im Creator ──
  // Editor: Erstellen-Thema. Testlauf: Probieren-Thema — ein
  // Durchspielen bleibt ein Durchspielen, auch aus dem Creator heraus.
  //
  // ACHTUNG, Reihenfolge: hier stand vorher ein `if (!puzzleGameState)
  // setBgmMode('puzzleCreate')` MIT `return () => setBgmMode('menu')`.
  // React raeumt bei JEDER Dep-Aenderung erst auf und laesst dann den
  // Rumpf laufen. Startete der Testlauf, feuerte also zuerst das
  // Aufraeumen ('menu') und der Rumpf tat danach nichts, weil
  // `puzzleGameState` gesetzt war — es blieb die Hauptmenue-Musik.
  // Der Rumpf setzt den Modus jetzt IMMER, und das Aufraeumen laeuft
  // nur noch beim tatsaechlichen Verlassen des Creators.
  useEffect(() => {
    if (!setBgmMode) return;
    setBgmMode(puzzleGameState ? 'puzzleAttempt' : 'puzzleCreate');
  }, [puzzleGameState, setBgmMode]);

  const bgmRef = useRef(setBgmMode);
  bgmRef.current = setBgmMode;
  useEffect(() => () => { if (bgmRef.current) bgmRef.current('menu'); }, []);

  // ── Puzzle Battle: socket listeners ──
  useEffect(() => {
    const onGameState = (state) => {
      if (window.ppZustandVeraltet?.(state)) return;
      if (!state.isPuzzle || puzzleIgnoreRef.current) return;
      // Gescheiterter Testlauf (Zugende ohne Sieg, alle Helden gefallen, Aufgeben): KEIN „PUZZLE FAILED“-Schirm, sondern
      // sofort zurück in den Editor (Al, 2.12.2026: stört beim Testen). Der Ergebnis-Zustand wird gar nicht erst angezeigt —
      // derselbe Rückweg wie `onPuzzleLeave`. Nur der Erfolg zeigt weiter seinen Schirm (er schaltet den Export frei).
      if (state.result && state.result.puzzleResult !== 'success') {
        puzzleIgnoreRef.current = true;
        puzzleRoomRef.current = null;
        if (window.stopSFX) window.stopSFX('defeat');
        if (state.roomId) socket.emit('leave_game', { roomId: state.roomId });
        setPuzzleGameState(null);
        setValidated(false);
        // Bewusst OHNE Hinweis-Toast: er lag oben rechts genau über „TEST PUZZLE“ und schluckte den Klick zum sofortigen Neuversuch.
        return;
      }
      puzzleRoomRef.current = state.roomId;
      setPuzzleGameState(state);
      // Musik steuert der Effekt oben aus `puzzleGameState`.
    };
    const onPuzzleError = (msg) => {
      notify('Puzzle error: ' + msg, 'error');
    };
    socket.on('game_state', onGameState);
    socket.on('puzzle_error', onPuzzleError);
    return () => {
      socket.off('game_state', onGameState);
      socket.off('puzzle_error', onPuzzleError);
    };
  }, [notify, setBgmMode]);

  // ── Puzzle Battle: leave handler ──
  const onPuzzleLeave = useCallback(() => {
    const gs = puzzleGameState;
    const roomId = puzzleRoomRef.current;
    puzzleIgnoreRef.current = true;  // Block any inflight game_state updates
    puzzleRoomRef.current = null;
    // Read result before clearing
    const result = gs?.result;
    const success = result?.isPuzzle && result?.puzzleResult === 'success';
    // v1146: eine laufende Loss-Fanfare endet mit dem Verlassen.
    if (window.stopSFX) window.stopSFX('defeat');
    // Clean up server-side
    if (roomId) socket.emit('leave_game', { roomId });
    // Return to creator
    setPuzzleGameState(null);
    puzzleRoomRef.current = null;
    // Musik: der Effekt oben schaltet beim Zuruecksetzen von
    // `puzzleGameState` von selbst auf 'puzzleCreate'.
    if (result) {
      setValidated(success);
      // Fanfare auch auf dem Editor-Pfad: das Board spielt sie beim
      // Ergebnis-Screen, aber im Create-Modus springt man von dort oft
      // sofort zurueck. `dedupe` verhindert, dass beide Wege
      // uebereinander klingen (Als Rueckmeldung 21.8.).
      if (success && window.playSFX) window.playSFX('victory', { dedupe: 3000 });
      notify(success ? '🧩 Puzzle validated! Export is now available.' : 'Puzzle not cleared — adjust and try again.', success ? 'success' : 'info');
    }
  }, [puzzleGameState, notify, setBgmMode]);

  const handleReset = useCallback(() => {
    setPlayers([emptyPlayer(), emptyPlayer()]);
    setAreaZones([[], []]);
    setDoomCounters([0, 0]);
    setPyramidPaid([0, 0]);
    setHand([]);
    setOppHand([]);
    setHandLv([]);
    setOppHandLv([]);
    setMeDebuffs([]);
    setOppDebuffs([]);
    setValidated(false);
    setEditTarget(null);
    setViewPile(null);
    try { localStorage.removeItem('pz-creator-state'); } catch (_) {}
    notify('Puzzle reset!', 'info');
  }, [notify]);

  // ── Tooltip (shared hook — wires BoardCard hover automatically) ──
  const { tooltipCard, tooltipSide, showTooltip: _showTooltip, hideTooltip, setTooltipCard, setTooltipSide } = useCardTooltip({ defaultSide: 'left' });
  // On touch devices, suppress hover tooltips (they never dismiss since there's no mouseLeave)
  const showTooltip = isTouchDevice ? () => {} : _showTooltip;

  // Re-register the board tooltip setter after returning from a validation battle.
  // GameBoard's unmount cleanup nullifies window._boardTooltipSetter — restore it here
  // whenever puzzleGameState transitions back to null.
  //
  // CRITICAL: must mirror useCardTooltip's own setter by resetting `tooltipSide`
  // to the default ('left') whenever a card is shown via BoardCard hover. If we
  // only set the card, a prior gallery hover ('right' side) leaks through — the
  // tooltip renders over the board, obscuring the card being hovered.
  useEffect(() => {
    if (puzzleGameState) return; // GameBoard is mounted and owns the setter
    window._boardTooltipSetter = (card) => {
      setTooltipCard(card || null);
      if (card) setTooltipSide('left');
    };
    return () => { window._boardTooltipSetter = null; };
  }, [puzzleGameState, setTooltipCard, setTooltipSide]);

  const cardDB = window.CARDS_BY_NAME || {};
  const getCard = useCallback((name) => cardDB[name] || null, [cardDB]);

  // ── Ascension map: Ascended Hero name → base Hero name ──
  const ascensionMap = useMemo(() => {
    const map = {};
    const allCards = window.AVAILABLE_CARDS || [];
    for (const c of allCards) {
      if (c.cardType !== 'Ascended Hero' || !(c.effectEn || c.effect)) continue;
      // Pattern: on top of a/an "Base Hero Name"  OR  Ascend from "Base Hero Name"
      const m = (c.effectEn || c.effect).match(/(?:on top of an? |Ascend from )"([^"]+)"/);
      if (m) {
        const baseName = m[1];
        // Waflav variants reference just "Waflav" — resolve to the actual Hero card
        if (baseName === 'Waflav') {
          const waflav = allCards.find(h => h.cardType === 'Hero' && h.name.startsWith('Waflav'));
          if (waflav) map[c.name] = waflav.name;
        } else {
          // Verify the base hero exists in the card DB
          if (cardDB[baseName]) map[c.name] = baseName;
        }
      }
    }
    return map;
  }, [cardDB]);

  // ── Board skin helper (same as existing game board) ──
  const zs = useCallback((zoneType) => {
    const boardId = user?.board;
    if (!boardId) return undefined;
    const num = boardId.replace(/\D/g, '');
    return {
      backgroundImage: 'url(/data/shop/boards/' + encodeURIComponent(zoneType + num) + '.png)',
      backgroundSize: 'cover', backgroundPosition: 'center',
    };
  }, [user?.board]);

  // ── Board auto-scaling ──
  // v8: fixes two v7 bugs Al hit:
  //   • FLICKER + REVERT (creator): the height shrink only applied while
  //     currently overflowing — the pass after a shrink measured "fits"
  //     and reset scale to the width value, oscillating big/small until
  //     the pass limiter froze it (usually on big). Now every pass
  //     steers toward the same fixed point min(widthFit, heightFit), so
  //     the iteration is a contraction and cannot bounce back.
  //   • TINY ZONES IN TEST MODE: --board-scale lives GLOBALLY on
  //     documentElement, and entering test mode does not unmount this
  //     component — only its render output becomes <GameBoard/>. The
  //     creator's ResizeObserver then fired one last time for the
  //     detached container with 0×0 → width formula clamped to
  //     MIN_SCALE 0.5 → and the rAF re-measure chain kept re-asserting
  //     0.5 for several frames, overriding GameBoard's own correct
  //     scaler. Guards: bail when the container is detached/zero-sized,
  //     and the effect now depends on test mode so it disconnects the
  //     observer and cancels pending rAFs on the mode switch (GameBoard
  //     owns the variable while mounted; on leaving test mode this
  //     effect re-runs and takes over again).
  // The height pass measures the plane's TRANSFORMED bounding box, so
  // the pseudo-3D projection (vertical compression + near-edge
  // overhang) is priced in automatically. Labels and min-heights don't
  // scale linearly with --board-scale, so the fit converges over a few
  // bounded rAF passes. It also publishes --pz-overhang: with the
  // plane's top-pivot tilt, the near rows project PAST the layout box
  // toward the camera — the margin reserves that space so they never
  // paint over the YOU label / staging hand.
  const inPuzzleTest = !!puzzleGameState;
  // Handle for the scaler's updateScale so state-driven effects can
  // re-kick a fit pass (see the effect after the scaler).
  const scaleKickRef = useRef(null);
  useEffect(() => {
    if (inPuzzleTest) return; // GameBoard owns --board-scale in test mode
    const container = boardWrapRef.current;
    if (!container) return;
    const IDEAL_WIDTH = 1000;
    const MIN_SCALE = 0.5;
    const MAX_SCALE = 1.1;
    let raf = 0, passes = 0;
    // ★★ v1442 (Als Befund 25.9.: „das Spielfeld atmet" — Puzzle-Editor
    // mit Wowhalla neu geladen, live reproduzierbar, lokal nicht).
    // Drei Fehler griffen ineinander:
    //  (1) Der Riegel konnte sich nie loesen. Im Bildlauf-Modus ist der
    //      Wrap `overflow-x: auto`, und `scrollWidth` ist dort nie kleiner
    //      als `clientWidth` — `layoutW` startete also bei `clientWidth`
    //      und lag damit IMMER ueber der Loese-Schwelle `clientWidth − 36`.
    //      Einmal eingerastet (beim Neuladen genuegt ein frueher Pass, in
    //      dem die Coolness-Stack-Spalte von Wowhalla schon misst, das
    //      Brett aber noch nicht eingepasst ist), blieb der Modus fuer
    //      immer an, auch wenn der Inhalt laengst passte.
    //  (2) Im eingerasteten Modus kam und ging der WAAGERECHTE Scroll-
    //      balken mit dem Ueberhang-Polster (`--pz-overhang-l/r`), das
    //      selbst vom Massstab abhaengt. Mit Balken ~17 px weniger Hoehe →
    //      Hoehen-Fit schrumpft → Polster schrumpft → Balken weg → Fit
    //      waechst → Balken wieder da. Headless-Chromium blendet Scroll-
    //      balken aus, deshalb war das in Tests unsichtbar.
    //  (3) Jede dieser Groessenaenderungen weckte den ResizeObserver, und
    //      der setzte `passes = 0` — die Obergrenze von 5 Durchgaengen
    //      griff nie, die Schleife lief endlos (5 Passes je Sekunde).
    // Fixes: (1) `scrollWidth` zaehlt nur noch, wenn es WIRKLICH ueber
    // `clientWidth` liegt, und die Loese-Schwelle waechst mit der Breite
    // (gemeinsamer Riegel `ppHScrollRiegel`, app-shared — das Kampfbrett
    // hatte denselben Fehler); (2) im eingerasteten Modus reserviert der
    // Hoehen-Fit die Balkenstaerke fest, statt `clientHeight` zu lesen —
    // die verfuegbare Hoehe haengt nicht mehr vom Ueberhang ab; (3) nur eine Groessenaenderung des WRAPS selbst setzt
    // den Zaehler zurueck, und ueber der Obergrenze wird kein neuer
    // Massstab mehr geschrieben (Schwingungsbremse).
    const MAX_PASSES = 5;
    let balkenH = 0;   // gemessene Staerke des waagerechten Balkens (v1442)
    const updateScale = () => {
      // Detached or collapsed container (mode switch, hidden tab):
      // never write a scale derived from a 0×0 measurement.
      if (!container.isConnected || container.clientWidth === 0) return;
      // Preserve the user's scroll offsets across this pass: during
      // pz-flat-measure the plane loses transform + overhang padding/
      // margin, scrollWidth/scrollHeight momentarily shrink, and the
      // browser CLAMPS the offsets down — a clamp that survives the
      // restore (same "snap back to far left" loop as on the battle
      // board). Restored, re-clamped against the FINAL extents, at the
      // end of the pass.
      const prevSL = container.scrollLeft;
      const prevST = container.scrollTop;
      // ★★ v1264 (Al 22.9.: „die Handzone ueberdeckt die Support Zones").
      // EINHEITEN UNTER `zoom`. Der Editor liegt in einem `.screen-full`,
      // und der traegt `zoom: var(--ui-scale)` (v803). Unter `zoom`
      // liefert `getBoundingClientRect` GEZEICHNETE Pixel, `offsetHeight`,
      // `clientHeight` und `scrollWidth` aber LAYOUT-Pixel. Dieser Pass hat
      // beides gemischt — richtig war er nur bei `--ui-scale` = 1, also
      // genau bei 1600×900. Darunter (Laptop, 1366×768: Faktor .85) kam
      // der Ueberhang der gekippten Ebene als 0 heraus, die Ebene ragte
      // unreserviert in die Handleiste; darueber (1920×1080: 1.2, 2560:
      // 1.6) wurde er ueberschaetzt und das Brett unnoetig klein.
      // Jede Laenge, die aus einem Rechteck stammt, geht deshalb durch
      // `L()` — Umrechnung auf Layout-Pixel, gemessen am Container selbst
      // (nicht aus `--ui-scale` gelesen: so stimmt es auch, falls je ein
      // weiterer Vorfahr zoomt).
      const _zr = container.getBoundingClientRect();
      const zoomFaktor = (container.offsetWidth > 0 && _zr.width > 0) ? _zr.width / container.offsetWidth : 1;
      const L = (v) => v / zoomFaktor;
      const widthScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, container.clientWidth / IDEAL_WIDTH));
      let scale = widthScale;
      // ── Legit-hscroll detection (v9, rev v13) ──
      // Measure the column FLAT (tilt neutralized) so only LAYOUT width
      // counts: transform overflow of the tilted plane must never open
      // the horizontal scrollbar. Layout overflow is real — Flying
      // Island zones or a narrow viewport — and switches the wrap into
      // pz-can-hscroll (tilt stays on + min-content chain, style.css).
      // IMPORTANT: container.scrollWidth alone cannot detect this. The
      // wrap's base overflow-x is `clip`, and a clipped box's reported
      // scrolling area EXCLUDES the clipped-away descendant overflow —
      // the read never rises above clientWidth, so the scrollbar could
      // never latch. (The battle detector reads under overflow-x:auto
      // thanks to its flat-measure exception — that asymmetry is why
      // battle worked and the creator silently didn't.) The layout
      // truth lives in the rows instead: row boxes stretch to the
      // container, but their first→last children span the real content
      // extent regardless of any ancestor clipping. scrollWidth is
      // still folded in via max() — in hscroll mode (overflow auto)
      // it's authoritative and also covers non-row content.
      container.classList.add('pz-flat-measure');
      // v1442 (1): `scrollWidth` hat im Bildlauf-Modus `clientWidth` als
      // Boden — nur ein echter Ueberstand zaehlt, sonst entscheidet der
      // gemessene Inhalt (Reihen + Zonen) allein.
      let layoutW = window.ppEchterUeberstand(container);
      container.querySelectorAll('.pz-board-plane .board-row').forEach(row => {
        const k = row.children;
        if (!k.length) return;
        const w = L(k[k.length - 1].getBoundingClientRect().right - k[0].getBoundingClientRect().left);
        if (w > layoutW) layoutW = w;
      });
      // Belt: union of every zone rect — structure-independent floor.
      // Immune to any future row/group wrapper reshuffling: as long as
      // zones exist, their horizontal span IS the board's layout width.
      let zMinL = Infinity, zMaxR = -Infinity;
      container.querySelectorAll('.pz-board-plane .board-zone').forEach(z => {
        const r = z.getBoundingClientRect();
        if (r.width === 0) return;
        if (r.left < zMinL) zMinL = r.left;
        if (r.right > zMaxR) zMaxR = r.right;
      });
      if (zMaxR > zMinL && L(zMaxR - zMinL) > layoutW) layoutW = L(zMaxR - zMinL);
      container.classList.remove('pz-flat-measure');
      // Hysteresis (v16): a single +4 threshold flaps when the layout
      // width sits right at the edge (exactly 3 Flying Islands) —
      // latching shows the scrollbar → clientHeight shrinks → the
      // scaler shrinks the board → width drops under the threshold →
      // unlatch → scrollbar gone → scale back up → relatch, forever
      // (the constant interface jitter). Once latched, stay latched
      // until the content is CLEARLY under the line.
      const wasLatched = container.classList.contains('pz-can-hscroll');
      // v1442 (1): gemeinsamer Riegel mit dem Kampfbrett (app-shared) —
      // mitwachsende Loese-Schwelle, siehe dort.
      const needsHScroll = window.ppHScrollRiegel(layoutW, container.clientWidth, wasLatched);
      // Diagnostics valve: run `window.PP_HSCROLL_DEBUG = true` in the
      // console to trace why the scrollbar does / doesn't latch.
      if (window.PP_HSCROLL_DEBUG) {
        console.log('[pz-hscroll]', {
          layoutW: Math.round(layoutW),
          clientWidth: container.clientWidth,
          needsHScroll,
          latched: container.classList.contains('pz-can-hscroll'),
          scale: getComputedStyle(document.documentElement).getPropertyValue('--board-scale').trim(),
        });
      }
      container.classList.toggle('pz-can-hscroll', needsHScroll);
      const plane = container.querySelector('.pz-board-plane');
      // v17: overhang from the projected CONTENT extent — absolute
      // assignment, not incremental. v16 measured the plane BOX
      // (including its own padding) against the clip box and added the
      // spill to the padding each pass. That can never converge: a box
      // whose projection is magnified by f can never contain its own
      // projection — every pixel of added padding is itself projected
      // to f pixels of new spill, so the loop diverged geometrically
      // (pad_{n+1} = f·pad_n + …), ballooning the padding to thousands
      // of px: gigantic scroll range, and the extreme lateral
      // perspective displacement smeared the zones into slivers.
      // The CONTENT's projected extent, in contrast, is finite and
      // independent of the padding (content sits centered in the box
      // and the magnification is symmetric about that center), so
      // needPad = (projectedContent − layoutContent) / 2 is a fixed
      // point: assigning it absolutely is idempotent and lands in one
      // pass. Clipping the padding's own projected (empty) region at
      // the clip wrapper is intentional and harmless.
      // v18: two-sided overhang — with the anchor on the middle hero
      // the projection is asymmetric about the box center; the side
      // farther from the anchor needs more padding. Same content-based
      // absolute math as v17 (never the box!), per side, corrected by
      // the measured signed gap (contracting recurrence, |1−f| < 1).
      if (plane && needsHScroll) {
        const clipBox = plane.closest('.pz-plane-clip');
        let pL = Infinity, pR = -Infinity;
        plane.querySelectorAll('.board-zone').forEach(z => {
          const r = z.getBoundingClientRect(); // transform ACTIVE
          if (r.width === 0) return;
          if (r.left < pL) pL = r.left;
          if (r.right > pR) pR = r.right;
        });
        if (clipBox && pR > pL) {
          const cr = clipBox.getBoundingClientRect();
          const cs = getComputedStyle(plane);
          const padL = parseFloat(cs.paddingLeft) || 0;
          const padR = parseFloat(cs.paddingRight) || 0;
          const contentW = Math.max(1, plane.offsetWidth - padL - padR);
          const newL = Math.min(contentW, Math.max(0, padL + L(cr.left - pL)));
          const newR = Math.min(contentW, Math.max(0, padR + L(pR - cr.right)));
          const prevL = parseFloat(container.style.getPropertyValue('--pz-overhang-l')) || 0;
          const prevR = parseFloat(container.style.getPropertyValue('--pz-overhang-r')) || 0;
          if (Math.abs(newL - prevL) > 0.5) container.style.setProperty('--pz-overhang-l', newL.toFixed(1) + 'px');
          if (Math.abs(newR - prevR) > 0.5) container.style.setProperty('--pz-overhang-r', newR.toFixed(1) + 'px');
        }
      } else if (container.style.getPropertyValue('--pz-overhang-l') || container.style.getPropertyValue('--pz-overhang-r')) {
        container.style.setProperty('--pz-overhang-l', '0px');
        container.style.setProperty('--pz-overhang-r', '0px');
      }
      if (plane) {
        const cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--board-scale')) || 1;
        const planeRect = plane.getBoundingClientRect(); // transformed extent (flat in hscroll mode)
        const planeH = L(planeRect.height);   // ★ v1264: Layout-Pixel, siehe oben
        if (planeRect.height > 0) {
          // Visual overhang of the tilted plane past its layout box.
          // With margin-bottom set to exactly this value, the plane's
          // layout consumption equals its visual extent (offsetHeight +
          // overhang = rect height) — so `needed` below can use the
          // rect height directly without double counting. Only write on
          // meaningful change to avoid layout churn.
          const overhang = Math.max(0, planeH - plane.offsetHeight);
          const prevOverhang = parseFloat(container.style.getPropertyValue('--pz-overhang')) || 0;
          if (Math.abs(overhang - prevOverhang) > 0.5) {
            container.style.setProperty('--pz-overhang', overhang.toFixed(1) + 'px');
          }
          // Everything else in the column: hand bars, side labels…
          // The plane sits inside .pz-plane-clip, which is the actual
          // DIRECT child of the wrap — compare against that box, or
          // its offsetHeight (containing the plane) would be added to
          // othersH and the plane double-counted in `needed`.
          const planeBox = plane.closest('.pz-plane-clip') || plane;
          let othersH = 0;
          for (const child of container.children) {
            if (child !== planeBox) othersH += child.offsetHeight;
          }
          const cs = getComputedStyle(container);
          const chrome = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
            + (parseFloat(cs.rowGap) || 0) * Math.max(0, container.children.length - 1);
          const needed = planeH + othersH + chrome;
          // Fixed point: ALWAYS steer toward the height fit (grow when
          // there is room, shrink when overflowing), capped by the
          // width fit — never "reset to width and re-shrink". The 6px
          // headroom keeps the converged state safely BELOW the
          // overflow threshold: subpixel rounding of the fit otherwise
          // leaves a 1–3px scrollHeight excess that surfaces as a
          // near-immobile vertical scrollbar.
          // v1442 (2): verfuegbare Hoehe UNABHAENGIG davon, ob der
          // waagerechte Balken gerade sichtbar ist. `clientHeight` zieht
          // ihn ab, sobald er erscheint — und ob er erscheint, haengt am
          // massstababhaengigen Ueberhang-Polster. Das war die Pendel-
          // Quelle. Jetzt: Innenhoehe ohne Balken, im Bildlauf-Modus
          // IMMER abzueglich der (einmal gemessenen) Balkenstaerke.
          // Overlay-Balken (macOS, Telefone) haben Staerke 0 → nichts
          // wird reserviert.
          const csH = getComputedStyle(container);
          const innenH = container.offsetHeight
            - (parseFloat(csH.borderTopWidth) || 0) - (parseFloat(csH.borderBottomWidth) || 0);
          const balkenJetzt = innenH - container.clientHeight;
          if (balkenJetzt > 0.5) balkenH = balkenJetzt;
          const verfuegbarH = needsHScroll ? innenH - balkenH : innenH;
          const heightFit = cur * ((verfuegbarH - 6) / Math.max(1, needed));
          scale = Math.max(MIN_SCALE, Math.min(widthScale, heightFit));
          // ── Visual width fit (v9, responsive) ──
          // overflow-x is `clip` outside hscroll mode, so the PROJECTED
          // width of the widest row content must fit the wrap on every
          // monitor or zones would be cut off. Row boxes stretch to full
          // width (flex), so measure actual content extent from the
          // first/last child rects — the near rows magnified by the
          // projection are automatically the binding case.
          if (!needsHScroll) {
            let maxContentW = 0;
            plane.querySelectorAll('.board-row').forEach(row => {
              const k = row.children;
              if (!k.length) return;
              const w = L(k[k.length - 1].getBoundingClientRect().right - k[0].getBoundingClientRect().left);
              if (w > maxContentW) maxContentW = w;
            });
            if (maxContentW > 0) {
              const widthFitVisual = cur * ((container.clientWidth - 6) / maxContentW);
              scale = Math.max(MIN_SCALE, Math.min(scale, widthFitVisual));
            }
          }
        }
      }
      const prev = parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 0;
      // ── Anchor measurement (v21: END of the pass, anchor only) ───
      // Runs after the latch toggle + overhang updates so the measured
      // frame is the rendered frame. Fold positions are no longer
      // measured at all — they are state-derived flow layout (see the
      // pz-area-fold JSX). Placed BEFORE the scroll restore below: the
      // flat toggle can clamp a latched scroll offset, and the restore
      // must run afterwards to repair it.
      container.classList.add('pz-flat-measure');
      const heroesMe = container.querySelectorAll('[data-hero-zone][data-hero-owner="me"]');
      const planeFlat = container.querySelector('.pz-board-plane');
      if (planeFlat && heroesMe.length >= 3) {
        const hz = Array.from(heroesMe)
          .sort((a, b) => +a.dataset.heroIdx - +b.dataset.heroIdx)
          .map(el => el.getBoundingClientRect());
        const plFlat = planeFlat.getBoundingClientRect();
        // Flat measurement = CONTENT coordinates; the origins consume
        // BOX coordinates — add the live padding-left (v19 lesson).
        const padLLive = parseFloat(container.style.getPropertyValue('--pz-overhang-l')) || 0;
        const anchorX = L((hz[1].left + hz[1].right) / 2 - plFlat.left) + padLLive;
        const prevAnchor = parseFloat(container.style.getPropertyValue('--pz-anchor-x')) || -1;
        if (Math.abs(anchorX - prevAnchor) > 0.5) {
          container.style.setProperty('--pz-anchor-x', anchorX.toFixed(1) + 'px');
        }
      }
      container.classList.remove('pz-flat-measure');
      // Latch-state change = frame change: force one settle pass so all
      // measurements re-run against the frame the browser applied.
      if (wasLatched !== needsHScroll && passes < MAX_PASSES) {
        passes++;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(updateScale);
      }
      // Restore the scroll offsets saved at the top of the pass,
      // re-clamped to the final extents (a genuinely shrunken board
      // lands on its new edge instead of past it).
      if (prevSL > 0) {
        const maxSL = Math.max(0, container.scrollWidth - container.clientWidth);
        const tSL = Math.min(prevSL, maxSL);
        if (container.scrollLeft !== tSL) container.scrollLeft = tSL;
      }
      if (prevST > 0) {
        const maxST = Math.max(0, container.scrollHeight - container.clientHeight);
        const tST = Math.min(prevST, maxST);
        if (container.scrollTop !== tST) container.scrollTop = tST;
      }
      if (Math.abs(prev - scale) > 0.003) {
        // v1442 (3): Schwingungsbremse. Ueber der Obergrenze schreibt der
        // Pass keinen neuen Massstab mehr — erst eine echte Groessen-
        // aenderung des Wraps oder eine Zustandsaenderung (scaleKick)
        // gibt wieder frei. Vorher wurde hier trotzdem geschrieben, nur
        // der naechste RAF entfiel, und der ResizeObserver fing die
        // Schleife wieder auf.
        if (passes >= MAX_PASSES) return;
        document.documentElement.style.setProperty('--board-scale', scale.toFixed(4));
        // Re-measure after the new scale lands (non-linear parts:
        // labels, min-heights, the projection itself) — bounded.
        if (passes < MAX_PASSES) {
          passes++;
          raf = requestAnimationFrame(updateScale);
        }
      } else {
        passes = 0;
      }
    };
    // v1442 (3): nur eine Groessenaenderung des WRAPS setzt den Zaehler
    // zurueck. Die Kinder aendern ihre Groesse als Folge jedes Massstab-
    // Schreibens — setzten sie ihn zurueck, waere die Obergrenze wirkungslos.
    let wrapGroesse = '';
    const ro = new ResizeObserver((eintraege) => {
      for (const e of eintraege) {
        if (e.target !== container) continue;
        const g = Math.round(e.contentRect.width) + 'x' + Math.round(e.contentRect.height);
        if (g !== wrapGroesse) { wrapGroesse = g; passes = 0; }
      }
      updateScale();
    });
    ro.observe(container);
    // The wrap's own size doesn't change when its CONTENT grows (hand
    // bars filling up, rows changing) — observe the column children too
    // so those changes re-trigger the fit. The scale deadband above
    // stops the observe→resize→observe feedback once converged.
    for (const child of container.children) ro.observe(child);
    // v16: expose the pass for the state-kick effect below. Pure WIDTH
    // changes of row content (adding/removing island zones) resize NO
    // observed border box — every observed element stretches to the
    // wrap's width and keeps its height — so the RO alone can miss the
    // exact moment the 3rd island crosses the hscroll threshold, and
    // the fold's area positions would lag one interaction behind.
    scaleKickRef.current = () => { passes = 0; updateScale(); };
    updateScale();
    return () => { scaleKickRef.current = null; ro.disconnect(); cancelAnimationFrame(raf); document.documentElement.style.setProperty('--board-scale', '1'); };
  }, [inPuzzleTest]);

  // Re-run the fit whenever layout-relevant creator state changes —
  // covers the RO blind spot described above (island zones, area
  // cards, hand bars all reshaping content without resizing any
  // observed box).
  //
  // ★★ v1250 (Als Befund 19.9.: „das komplette Spielfeld verschiebt
  // sich stueckweise nach rechts, wenn ich eine Goldanzeige
  // editiere").
  //
  // Der Ausloeser hing an `players` — und da steht ALLES drin, was der
  // Editor ueber eine Seite weiss: Gold, Debuffs, HP-Werte, Zaehler.
  // Jeder Tastendruck im Goldfeld hat damit einen vollen Fit-Pass
  // gestartet, obwohl sich am Layout nichts aendert. Und dieser Pass
  // ist im Bildlauf-Modus nicht vollstaendig idempotent: er korrigiert
  // das seitliche Polster (`--pz-overhang-l/r`) ueber den GEMESSENEN
  // Spalt, was sich pro Durchlauf um ein paar Pixel nachjustiert —
  // sichtbar als schrittweises Wandern.
  //
  // Jetzt haengt der Ausloeser an einer FORMSIGNATUR: nur die Dinge,
  // die Breite und Aufbau des Bretts wirklich veraendern. Gold und
  // Debuffs stehen nicht drin, ihr Editieren laesst das Brett in Ruhe.
  const brettForm = useMemo(() => players.map(p => [
    (p.islandZoneCount || []).join(','),
    (p.permanents || []).length,
    (p.coolnessStack || []).length > 0 ? 1 : 0,
    (p.creationZone || []).length > 0 ? 1 : 0,
    (p.sideDeck || []).length > 0 ? 1 : 0,
    (p.heroes || []).map(h => (h ? h.name : '-')).join('|'),
  ].join('~')).join('//'), [players]);
  useEffect(() => {
    if (scaleKickRef.current) scaleKickRef.current();
  }, [brettForm, areaZones, hand.length, oppHand.length]);

  const invalidate = useCallback(() => setValidated(false), []);
  // Invalidate whenever hands change (covers add, remove, reorder, drag-drop)
  const handMountedRef = useRef(false);
  useEffect(() => {
    if (!handMountedRef.current) { handMountedRef.current = true; return; }
    invalidate();
  }, [hand, oppHand]);
  // Puppets (v711, Als Befund 4.9.): verliert eine Seite ihren letzten
  // Tri Fecta / Tri Ad, verschwinden alle Luck- und Preserve-Counter
  // dieser Seite — wie im Spiel (`purgePuppetCountersIfOrphaned`).
  // Laeuft nach JEDER Spieleraenderung (Held entfernt, ersetzt, geladen).
  const stripOrphanedPuppetCounters = (p) => {
    if (!p || puppetsInPlay([p])) return p;
    for (const h of (p.heroes || [])) if (h && h._luckCounter) delete h._luckCounter;
    if (p._creatureStatuses) {
      for (const key of Object.keys(p._creatureStatuses)) {
        const cs = p._creatureStatuses[key];
        if (!cs) continue;
        delete cs.luck; delete cs.preserve;
        if (Object.keys(cs).length === 0) delete p._creatureStatuses[key];
      }
    }
    return p;
  };
  const updatePlayer = useCallback((idx, fn) => {
    setPlayers(prev => { const next = [...prev]; next[idx] = stripOrphanedPuppetCounters(fn(JSON.parse(JSON.stringify(prev[idx])))); return next; });
    invalidate();
  }, [invalidate]);
  const updateArea = useCallback((idx, fn) => {
    setAreaZones(prev => {
      const next = [...prev];
      const before = [...prev[idx]];
      const after = fn([...prev[idx]]);
      next[idx] = after;
      // If "Wowhalla, the Hall of the Cool" was just removed from this
      // player's Area, drop their Coolness Stack — the Stack only
      // exists while Wowhalla is in play.
      const hadWowhalla = before.includes('Wowhalla, the Hall of the Cool');
      const hasWowhalla = after.includes('Wowhalla, the Hall of the Cool');
      if (hadWowhalla && !hasWowhalla) {
        setPlayers(ps => {
          const cp = [...ps];
          if (cp[idx]?.coolnessStack?.length > 0) {
            cp[idx] = { ...cp[idx], coolnessStack: [] };
          }
          return cp;
        });
      }
      return next;
    });
    invalidate();
  }, [invalidate]);

  // add/remove helpers do NOT play SFX themselves — they're called both from
  // user-facing actions AND as part of drag-to-place flows where they'd
  // double up with placement/discard. Call sites play the sound instead.
  const addToHand = useCallback((card) => { setHand(prev => [...prev, card.name]); invalidate(); }, [invalidate]);
  const removeFromHand = useCallback((idx) => { setHand(prev => prev.filter((_, i) => i !== idx)); setHandLv(prev => lvEntfernen(prev, idx)); invalidate(); }, [invalidate]);
  const addToOppHand = useCallback((card) => { setOppHand(prev => [...prev, card.name]); invalidate(); }, [invalidate]);
  const removeFromOppHand = useCallback((idx) => { setOppHand(prev => prev.filter((_, i) => i !== idx)); setOppHandLv(prev => lvEntfernen(prev, idx)); invalidate(); }, [invalidate]);
  /** Stufe der Handkopie `idx` setzen (`wert` = gedruckte Stufe oder null → zurück auf die gedruckte). */
  const setzeLv = useCallback((istOpp, idx, wert, gedruckt) => {
    const neu = (wert == null || wert === gedruckt) ? null : Math.max(0, Math.min(LV_MAX, wert));
    (istOpp ? setOppHandLv : setHandLv)(prev => {
      const n = Array.from({ length: Math.max(prev.length, idx + 1) }, (_, i) => prev[i] ?? null);
      n[idx] = neu;
      return n;
    });
    invalidate();
  }, [invalidate]);
  // ★ v1427 (Als Befund 25.9.: Karten aus der Creation Zone liessen sich
  // per Ziehen nicht wegbewegen). Jede Ablage raeumte ihre Quelle mit
  // „oppHand → Gegnerhand, SONST eigene Hand" — ein Zug aus Crestinas
  // Vorrat nahm deshalb eine falsche HANDKARTE weg und liess die gezogene
  // Karte im Vorrat liegen. Jetzt raeumt EINE Stelle jede Handquelle.
  const entferneAusHandquelle = useCallback((quelle, idx) => {
    if (idx == null) return;
    if (quelle === 'oppHand') removeFromOppHand(idx);
    else if (quelle === 'creation' || quelle === 'oppCreation') {
      updatePlayer(quelle === 'creation' ? 0 : 1, pp => {
        pp.creationZone = (pp.creationZone || []).filter((_, i) => i !== idx);
        return pp;
      });
    } else removeFromHand(idx);
  }, [removeFromHand, removeFromOppHand, updatePlayer]);

  // ── Placement ──
  const placeHero = useCallback((cardName, si, hi) => {
    const c = getCard(cardName); if (!c || (c.cardType !== 'Hero' && c.cardType !== 'Ascended Hero')) return;
    if (window.playSFX) window.playSFX('placement');
    updatePlayer(si, (p) => {
      const old = p.heroes[hi];
      if (old) setHand(prev => [...prev, old.name]);
      // Ascended Heroes ohne eigene Werte („stats are equal to its base
      // Hero's stats", Styx, the Opened Gate) starten mit denen der Basis.
      const statSource = c.hp == null && c.cardType === 'Ascended Hero' && ascensionMap[c.name]
        ? getCard(ascensionMap[c.name]) || c
        : c;
      p.heroes[hi] = { name: c.name, hp: statSource.hp || 0, maxHp: statSource.hp || 0, atk: statSource.atk || 0, baseAtk: statSource.atk || 0, statuses: {} };
      // Profil → Skins: der gewählte Skin wird beim Aufstellen automatisch übernommen (im Edit-Fenster änderbar).
      if (user?.heroSkins?.[c.name]) p.heroes[hi].skin = user.heroSkins[c.name];
      p.abilityZones[hi] = [[], [], []];
      // For Ascended Heroes, use the base hero's starting abilities
      const abilitySource = c.cardType === 'Ascended Hero' && ascensionMap[c.name]
        ? getCard(ascensionMap[c.name]) || c
        : c;
      if (abilitySource.startingAbility1 && abilitySource.startingAbility2 && abilitySource.startingAbility1 === abilitySource.startingAbility2) {
        p.abilityZones[hi][1] = [abilitySource.startingAbility1, abilitySource.startingAbility2];
      } else {
        if (abilitySource.startingAbility1) p.abilityZones[hi][0] = [abilitySource.startingAbility1];
        if (abilitySource.startingAbility2) p.abilityZones[hi][1] = [abilitySource.startingAbility2];
      }
      return p;
    });
  }, [getCard, updatePlayer, ascensionMap]);

  // ★ 2.12.2026 — EIN STAPEL JE ABILITY UND HELD (wie im Spiel, `engine.abilityZielZone`): Fuehrt der Held die Ability schon in einer
  // ANDEREN Zone, kommt die Kopie auf diesen Stapel — nie in eine eigene Zone (sonst zaehlte sie im Spiel als Level 1 und belegte eine
  // Zone mehr; so entstanden Puzzles mit zwei Creativity nebeneinander). Ist die Zielzone leer, wandert der ganze Stapel dorthin
  // (Stapel verschieben); liegt dort eine andere Ability, bleibt sie liegen und der Stapel an seinem Platz.
  // `quelle` = Herkunftszone eines Zonenwechsels ({zt, si, hi, slot}): ihre oberste Kopie ist schon unterwegs (`clearZone`) und zaehlt
  // beim Stapel nicht mehr mit — der Server legt beim Laden/Export ohnehin zusammen (`puzzle-stapel.js`).
  const placeAbility = useCallback((cardName, si, hi, slot, quelle = null) => {
    const c = getCard(cardName); if (!c || c.cardType !== 'Ability') return;
    if (!players[si].heroes[hi]) { notify('Place a Hero first!', 'error'); return; }
    const zonen = players[si].abilityZones[hi];
    const zone = zonen[slot];
    const stapelRest = (z) => (zonen[z] || []).length
      - (quelle && quelle.zt === 'ability' && quelle.si === si && quelle.hi === hi && quelle.slot === z ? 1 : 0);
    const andere = zonen.findIndex((z, i) => i !== slot && (z || []).length > 0 && z[0] === cardName && stapelRest(i) > 0);
    if (andere >= 0 && stapelRest(andere) >= 3) { notify('Max level!', 'error'); return; }
    if (zone.length > 0 && zone[0] === cardName && zone.length >= 3) { notify('Max level!', 'error'); return; }
    if (window.playSFX) window.playSFX('placement');
    if (andere < 0 && zone.length > 0 && zone[0] !== cardName) setHand(prev => [...prev, ...zone]);
    updatePlayer(si, (p) => {
      const az = p.abilityZones[hi];
      if (andere >= 0) {
        const stapel = [...(az[andere] || []), cardName];
        if ((az[slot] || []).length === 0) { az[slot] = stapel; az[andere] = []; }
        else az[andere] = stapel;
      }
      else if (az[slot].length > 0 && az[slot][0] === cardName) az[slot].push(cardName);
      else az[slot] = [cardName];
      // Biomancy sync: when Biomancy is placed/stacked on a hero, every
      // Biomancy Token already sitting on that hero snaps to the new level.
      if (cardName === 'Biomancy') {
        let n = 0;
        for (const s of (p.abilityZones[hi] || [])) for (const cc of (s || [])) if (cc === 'Biomancy') n++;
        const level = Math.max(1, Math.min(3, n || 1));
        const stats = { 1: 40, 2: 60, 3: 80 }[level];
        for (let z = 0; z < (p.supportZones[hi] || []).length; z++) {
          const cards = p.supportZones[hi][z] || [];
          if (!cards.length) continue;
          const sc = getCard(cards[0]);
          if (sc?.cardType !== 'Potion') continue;
          if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
          p._customSupportHp[hi][z] = stats;
          if (!p._creatureStatuses) p._creatureStatuses = {};
          const cs = { ...(p._creatureStatuses[hi + '-' + z] || {}), biomancyLevel: level };
          p._creatureStatuses[hi + '-' + z] = cs;
        }
      }
      return p;
    });
  }, [getCard, players, updatePlayer, notify]);

  // Biomancy Token stats by level. Matches engine's biomancy.js LEVEL_STATS.
  const BIOMANCY_STATS = { 1: 40, 2: 60, 3: 80 };
  // Count a hero's Biomancy ability level = number of "Biomancy" cards
  // across its three ability slots, clamped to 1..3 (a Biomancy Token is
  // at least level 1 even on a hero with no Biomancy ability, per user
  // intent that tokens always have a sensible default).
  const getHeroBiomancyLevel = useCallback((p, hi) => {
    const ab = (p.abilityZones?.[hi] || []);
    let n = 0;
    for (const slot of ab) for (const c of (slot || [])) if (c === 'Biomancy') n++;
    return Math.max(1, Math.min(3, n || 1));
  }, []);

  // ★ Darion, the Blood-Crazy Groundskeeper: „All Artifacts equipped to this Hero share 1 Support Zone." Der Editor kennt keine Kartenskripte — die Heldennamen
  // stehen hier (Spiegel von `equipsShareZone` im Heldenskript; `EQUIP_STAPEL_HELDEN` ergaenzen, wenn ein weiterer Held das kann).
  const EQUIP_STAPEL_HELDEN = ['Darion, the Blood-Crazy Groundskeeper'];
  const istEquipName = useCallback((n) => {
    const c = getCard(n);
    return !!c && c.cardType === 'Artifact' && (c.subtype || '').toLowerCase() === 'equipment';
  }, [getCard]);
  /** Der Platz (0–2) des Equip-Stapels dieses Helden, sonst -1 — nur, wenn der Held seine Equips teilt. */
  const equipStapelPlatz = useCallback((p, hi) => {
    const held = p?.heroes?.[hi];
    if (!held || !EQUIP_STAPEL_HELDEN.includes(held.name || held)) return -1;
    const zonen = p.supportZones?.[hi] || [];
    for (let z = 0; z < 3; z++) { if ((zonen[z] || []).length > 0 && istEquipName(zonen[z][0])) return z; }
    return -1;
  }, [istEquipName]);

  // ★ Alice, the Transfer Student: gleichnamige Creatures in den Support Zones ihrer Seite teilen sich EINE Zone (`_alice-shared.js`).
  // Im Editor STAPELT eine Creature, die auf eine Zone mit gleichnamigen Creatures fällt, solange Alice in der Aufstellung dieser
  // Seite steht; ohne Alice ersetzt sie wie bisher. HP/Status des Platzes bleiben (der Server setzt sie auf die erste Kopie).
  const istKreaturName = useCallback((n) => {
    const c = getCard(n);
    if (!c) return false;
    // wie `canShareSupportSlot` im Spiel (app-board.jsx): Creature im Kartentyp ODER im Untertyp (Tokens)
    return String(c.cardType || '').split('/').some(x => x.trim() === 'Creature') || String(c.subtype || '').split('/').some(x => x.trim() === 'Creature');
  }, [getCard]);
  const aliceImLineup = (p) => (p?.heroes || []).some(h => (h?.name || h) === 'Alice, the Transfer Student');
  /** Ob `cardName`, auf diesen Platz gelegt, einen Alice-Stapel eröffnet bzw. erweitert (statt zu ersetzen). */
  const kreaturStapeltHier = useCallback((cardName, si, hi, slot) => {
    const zone = players[si]?.supportZones?.[hi]?.[slot] || [];
    return zone.length > 0 && zone.every(n => n === cardName) && istKreaturName(cardName) && aliceImLineup(players[si]);
  }, [players, istKreaturName]);
  /** Ein Stapel gleichnamiger Creatures (Alice): Zonenwechsel/Entfernen nimmt nur die oberste Kopie. */
  const istKreaturStapel = (zone) => (zone || []).length > 1 && zone.every(n => n === zone[0]) && istKreaturName(zone[0]);

  const placeSupport = useCallback((cardName, si, hi, slot) => {
    if (window.playSFX) window.playSFX('placement');
    // ★ Darion: ein weiteres Equip STAPELT sich auf den Equip-Stapel des Helden — egal, auf welche seiner Zonen es fiel (wie im Spiel, wo der Server
    // es Pflicht in den Stapel legt); beliebig viele. Das ERSTE Equip legt wie gewohnt in die gewaehlte Zone und eroeffnet den Stapel.
    if (istEquipName(cardName)) {
      const st = equipStapelPlatz(players[si], hi);
      if (st >= 0) {
        updatePlayer(si, (p) => { p.supportZones[hi][st].push(cardName); return p; });
        return;
      }
    }
    const zone = players[si].supportZones[hi][slot];
    // v768: Abilities in einer Support Zone (Xal) STAPELN wie in einer
    // echten Ability-Zone — gleicher Name, hoechstens 3. Ohne diesen
    // Zweig wuerde der Editor den Stapel bei jedem Ablegen ersetzen und
    // Level 2/3 waeren nicht baubar.
    if (getCard(cardName)?.cardType === 'Ability'
        && zone.length > 0 && zone[0] === cardName && zone.length < 3) {
      updatePlayer(si, (p) => { p.supportZones[hi][slot].push(cardName); return p; });
      return;
    }
    // ★ Alice, the Transfer Student: gleichnamige Creature stapelt statt zu ersetzen (ohne Obergrenze; die alte Kopie bleibt liegen).
    if (kreaturStapeltHier(cardName, si, hi, slot)) {
      updatePlayer(si, (p) => { p.supportZones[hi][slot].push(cardName); return p; });
      return;
    }
    if (zone.length > 0) {
      // Replacing a Flying Island — drop exactly 2 island zones (the
      // rightmost pair). Multiple stacked Flying Islands each keep their
      // own 2 zones; only the replaced card's pair goes.
      if (zone[0] === 'Flying Island in the Sky') {
        updatePlayer(si, (p) => {
          const islandCount = (p.islandZoneCount || [0,0,0])[hi] || 0;
          const removeCount = Math.min(2, islandCount);
          if (removeCount > 0) {
            p.supportZones[hi].splice(p.supportZones[hi].length - removeCount, removeCount);
            p.islandZoneCount[hi] = islandCount - removeCount;
          }
          // Clear old creature metadata
          if (p._customSupportHp?.[hi]) p._customSupportHp[hi][slot] = null;
          if (p._creatureStatuses) delete p._creatureStatuses[hi + '-' + slot];
          p.supportZones[hi][slot] = [cardName];
          // Set default HP from card data
          const nc = getCard(cardName);
          if (nc?.hp) { if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]]; p._customSupportHp[hi][slot] = nc.hp; }
          // If new card is also a Flying Island, re-add islands
          if (cardName === 'Flying Island in the Sky') {
            if (!p.islandZoneCount) p.islandZoneCount = [0, 0, 0];
            p.supportZones[hi].push([], []);
            p.islandZoneCount[hi] += 2;
          }
          return p;
        });
        setHand(prev => [...prev, ...zone]);
        return;
      }
      setHand(prev => [...prev, ...zone]);
    }
    updatePlayer(si, (p) => {
      // Clear old creature metadata when replacing
      if (p._customSupportHp?.[hi]) p._customSupportHp[hi][slot] = null;
      if (p._creatureStatuses) delete p._creatureStatuses[hi + '-' + slot];
      p.supportZones[hi][slot] = [cardName];
      const nc = getCard(cardName);
      // Potions placed into a Support Zone become Biomancy Tokens. Stamp
      // their initial level from the hero's Biomancy ability count so
      // puzzle authors get the "matches ability" default for free; the
      // user can override via the stat editor.
      if (nc?.cardType === 'Potion') {
        const level = getHeroBiomancyLevel(p, hi);
        const stats = BIOMANCY_STATS[level];
        if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
        p._customSupportHp[hi][slot] = stats;
        if (!p._creatureStatuses) p._creatureStatuses = {};
        p._creatureStatuses[hi + '-' + slot] = { biomancyLevel: level };
      } else if (nc?.hp) {
        if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
        p._customSupportHp[hi][slot] = nc.hp;
      }
      // Flying Island adds 2 island zones
      if (cardName === 'Flying Island in the Sky') {
        if (!p.islandZoneCount) p.islandZoneCount = [0, 0, 0];
        p.supportZones[hi].push([], []);
        p.islandZoneCount[hi] += 2;
      }
      return p;
    });
  }, [players, updatePlayer, getCard, getHeroBiomancyLevel, istEquipName, equipStapelPlatz, kreaturStapeltHier]);

  const placeSurprise = useCallback((cardName, si, hi) => {
    if (!players[si].heroes[hi]) { notify('Place a Hero first!', 'error'); return; }
    if (window.playSFX) window.playSFX('placement');
    if (players[si].surpriseZones[hi].length > 0) setHand(prev => [...prev, ...players[si].surpriseZones[hi]]);
    updatePlayer(si, (p) => { p.surpriseZones[hi] = [cardName]; return p; });
  }, [players, updatePlayer, notify]);

  /**
   * ★ v1051: ANHAENGEN statt ersetzen. Seit „Spatial Crevice" kann eine
   * Seite mehrere Areas halten, der Editor muss den Stapel also bauen
   * koennen. Geprueft wird mit DERSELBEN Regel wie im Spiel
   * (`window.canPlaceAnotherArea` spiegelt `_engine.js#
   * canPlaceAnotherArea`): Platz unter dem Limit UND keine Dublette.
   *
   * Frueher schob diese Funktion die vorhandene Area zurueck auf die
   * Hand — das war die Ersetzungs-Logik eines Ein-Karten-Slots und
   * wuerde den Stapel jetzt jedes Mal abraeumen. Ersetzen geht im
   * Editor wie in jeder anderen Zone: Karte per Rechtsklick weg, neue
   * drauf.
   */
  const placeArea = useCallback((cardName, si) => {
    const zone = areaZones[si] || [];
    if (!window.canPlaceAnotherArea(zone, cardName)) {
      const grund = zone.includes(cardName)
        ? `"${cardName}" is already in play — only DIFFERENT Areas are allowed.`
        : `Area limit reached (${window.computeAreaLimit(zone)}). "Spatial Crevice" raises it to 3.`;
      notify(grund, 'info');
      if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 });
      return;
    }
    if (window.playSFX) window.playSFX('placement');
    // ★ Die Pruefung steht ZUSAETZLICH im Updater, nicht nur oben: `zone`
    // stammt aus dem Closure und ist bei zwei Aufrufen im selben Tick
    // beide Male der ALTE Stand. Nur hier drin sieht die Regel den
    // wirklich aktuellen Zoneninhalt — damit kann kein Aufrufweg, auch
    // kein kuenftiger, versehentlich doppelt anhaengen.
    updateArea(si, (prev) => (
      window.canPlaceAnotherArea(prev, cardName) ? [...prev, cardName] : prev
    ));
  }, [areaZones, updateArea, notify]);

  const placePermanent = useCallback((cardName, si) => {
    if (window.playSFX) window.playSFX('placement');
    updatePlayer(si, (p) => { p.permanents.push({ name: cardName, id: 'p' + Date.now() + Math.random() }); return p; });
  }, [updatePlayer]);

  const removeCard = useCallback((si, zt, hi, slot) => {
    if (window.playSFX) window.playSFX('discard');
    if (zt === 'hero') updatePlayer(si, (p) => { p.heroes[hi] = null; p.abilityZones[hi] = [[], [], []]; p.supportZones[hi] = [[], [], []]; p.surpriseZones[hi] = []; if (p.islandZoneCount) p.islandZoneCount[hi] = 0; return p; });
    else if (zt === 'ability') updatePlayer(si, (p) => { p.abilityZones[hi][slot] = []; return p; });
    else if (zt === 'support') updatePlayer(si, (p) => {
      // ★ Darion: aus einem Equip-Stapel faellt nur die OBERSTE Karte, der Rest bleibt liegen.
      const zoneAlt = p.supportZones[hi][slot] || [];
      if (zoneAlt.length > 1 && zoneAlt.every(istEquipName)) { p.supportZones[hi][slot] = zoneAlt.slice(0, -1); return p; }
      // ★ Alice-Stapel gleichnamiger Creatures: ebenso nur die oberste Kopie (HP/Status des Platzes bleiben).
      if (istKreaturStapel(zoneAlt)) { p.supportZones[hi][slot] = zoneAlt.slice(0, -1); return p; }
      const removedCard = p.supportZones[hi][slot][0];
      p.supportZones[hi][slot] = [];
      // Clear creature metadata
      if (p._customSupportHp?.[hi]) p._customSupportHp[hi][slot] = null;
      if (p._creatureStatuses) delete p._creatureStatuses[hi + '-' + slot];
      // If removing ONE Flying Island, remove exactly 2 island zones
      // (the rightmost pair). Multiple stacked Flying Islands on the same
      // hero each contribute their own 2 zones, so destroying one copy
      // must not wipe out the other copies' zones.
      if (removedCard === 'Flying Island in the Sky') {
        const islandCount = (p.islandZoneCount || [0,0,0])[hi] || 0;
        const removeCount = Math.min(2, islandCount);
        if (removeCount > 0) {
          p.supportZones[hi].splice(p.supportZones[hi].length - removeCount, removeCount);
          if (!p.islandZoneCount) p.islandZoneCount = [0,0,0];
          p.islandZoneCount[hi] = islandCount - removeCount;
        }
      }
      return p;
    });
    else if (zt === 'surprise') updatePlayer(si, (p) => { p.surpriseZones[hi] = []; return p; });
    // ★ v1051: `slot` ist der Platz IM STAPEL — es faellt genau eine
    // Area, nicht die ganze Zone.
    else if (zt === 'area') updateArea(si, (prev) => prev.filter((_, i) => i !== slot));
    else if (zt === 'permanent') updatePlayer(si, (p) => { p.permanents.splice(slot, 1); return p; });
  }, [updatePlayer, updateArea, istEquipName, istKreaturName]);

  /**
   * Nimmt dieser Held Abilities in seine Support Zones? (v768)
   *
   * Spiegelt `engine.heroAcceptsAbilitiesInSupport`: das Flag
   * `abilitiesInSupportZones` steht am HELDEN (Xal) oder an einem an
   * ihm ausgeruesteten Artefakt (Xalibur). Der Editor kennt keine
   * Kartenskripte, deshalb die Namensliste — sie ist kurz und wird
   * hier gefuehrt, damit klar ist, wo sie zu ergaenzen waere.
   */
  const ABILITY_SUPPORT_KARTEN = ['Xal, the Animated Armor', 'Xalibur'];
  const akzeptiertAbilities = useCallback((p, hi) => {
    const held = p?.heroes?.[hi];
    if (!held) return false;
    // Helden liegen im Editor als OBJEKT vor (`{ name, hp, … }`), nicht
    // als blosser Name — das war der Grund, warum der Editor die Ablage
    // weiter verweigert hat (Als Befund 5.9.).
    if (ABILITY_SUPPORT_KARTEN.includes(held.name || held)) return true;
    const zonen = p.supportZones?.[hi] || [];
    return zonen.some(slot => (slot || []).some(n => ABILITY_SUPPORT_KARTEN.includes(n)));
  }, []);

  const canDrop = useCallback((cardName, zt, si, hi, slot) => {
    const c = getCard(cardName); if (!c) return false;
    const p = players[si];
    // Creature-like: cardType OR subtype contains "Creature". This catches
    // standard Creatures, Creature/Token hybrids, and Artifact-Creature
    // hybrids (Pollution Spewer and any future card with cardType: 'Artifact'
    // + subtype: 'Creature') — they all occupy a Support Zone as a Creature.
    const isCreatureLike = c.cardType === 'Creature'
      || c.cardType === 'Token'
      || c.cardType === 'Creature/Token'
      || (c.subtype || '').split('/').some(t => t.trim() === 'Creature');
    if (zt === 'hero') return c.cardType === 'Hero' || c.cardType === 'Ascended Hero';
    if (zt === 'ability') {
      // Eine Zone auf Stufe 3 nimmt keine vierte Kopie mehr an: `placeAbility` wuerde sie abweisen, nachdem die Quelle schon geleert ist
      // (eine gezogene Kopie ginge verloren).
      const ziel = p.abilityZones[hi]?.[slot] || [];
      // Ein Stapel je Ability und Held (s. `placeAbility`): ein voller gleichnamiger Stapel in einer ANDEREN Zone nimmt ebenfalls nichts mehr an.
      const vollAnderswo = (p.abilityZones[hi] || []).some((z, i) => i !== slot && (z || []).length >= 3 && z[0] === cardName);
      return c.cardType === 'Ability' && !!p.heroes[hi] && !(ziel.length >= 3 && ziel[0] === cardName) && !vollAnderswo;
    }
    if (zt === 'support') {
      const islandCount = (p.islandZoneCount || [0,0,0])[hi] || 0;
      const baseCount = (p.supportZones[hi] || []).length - islandCount;
      const isIsland = slot != null && slot >= baseCount;
      // Potions dropped into a Support Zone become Biomancy Tokens — a
      // Creature/Token with 40/60/80 HP and a "once per turn: deal 40/60/80
      // damage" effect, scaling with the Hero's Biomancy Ability level.
      // Allow them on both base and Island zones (they're Creature-like).
      if (c.cardType === 'Potion') return true;
      if (isIsland) return isCreatureLike;
      // v768: Abilities duerfen in die Support Zones eines Helden, der
      // das kann (Xal, the Animated Armor; ein Held mit Xalibur). Der
      // Editor prueft dieselbe Bedingung wie die Engine — Flag am
      // Helden ODER an einem seiner Support-Karten-Artefakte.
      if (c.cardType === 'Ability' && akzeptiertAbilities(p, hi)) return true;
      return isCreatureLike || c.subtype === 'Equipment' || c.subtype === 'Attachment' || pzAlsAnhaengsel(c.name);
    }
    if (zt === 'surprise') return !!p.heroes[hi] && c.subtype === 'Surprise';
    // ★ v1051: dieselbe Regel wie im Spiel — Platz UND keine Dublette.
    // Ohne das leuchtete die Zone auch dann auf, wenn der Ablegen-Pfad
    // die Karte gleich wieder abweist.
    if (zt === 'area') return c.subtype === 'Area'
      && window.canPlaceAnotherArea(areaZones[si], c.name);
    if (zt === 'permanent') return true;
    return false;
  }, [getCard, players, akzeptiertAbilities, areaZones]);

  // ── Drag ──
  // Aufraeumer fuer den Box-Klang des laufenden Zuges (siehe `onDragStart`).
  const boxKlangRef = useRef(null);
  // Aufraeumer fuer den Loslass-Klang des laufenden Zuges (siehe `onDragStart`).
  const loslassKlangRef = useRef(null);
  const onDragStart = useCallback((e, cardName, handIdx, source, handSource) => {
    // ★★ v1215: Hover-Riegel fruehzeitig, nicht erst ueber den Effekt
    // (siehe app-board, derselbe Befund) — aber NICHT mehr im
    // `dragstart` selbst, sondern im naechsten Tick: siehe `riegelSpaeter`.
    riegelSpaeter();
    setDragCardName(cardName); setDragHandIdx(handIdx); setDragSource(source || null); setDragHandSource(handSource || null);
    // Erst im naechsten Tick verstecken — siehe `ziehLaeuft`.
    setZiehLaeuft(false);
    setTimeout(() => setZiehLaeuft(true), 0);
    hideTooltip(); // dismiss tooltip during drag
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', '');
    // ★ KLANG BEIM LOSLASSEN (Als Vorgabe 27.10.: „Lässt man eine gedraggte Karte los, fehlt noch ein Sound" — und: er soll derselbe sein
    // wie bei den Handkarten, also `reorder`; ein Klang beim ANHEBEN ist ausdruecklich nicht gewollt, „lästig"): EIN Klang je Zug. Beendet
    // wird er durch das erste `drop` (ein Ziel hat angenommen) oder `dragend` (nirgends gelandet, Escape); `drop` kommt auch dann an, wenn die
    // Quelle beim Ablegen aus dem DOM faellt (dann bleibt `dragend` aus). Ausgewertet erst im naechsten Tick: das Umsortieren der Hand hat
    // seinen Klang (`draw`) dann schon gespielt, der zweite entfaellt; eine frische Karte aus der Box, die nirgends landet, bekommt weiter
    // nur ihr `discard` (siehe unten).
    if (loslassKlangRef.current) loslassKlangRef.current();
    {
      const frischAusBox = handIdx == null && !source && !handSource;
      const abraeumen = () => {
        document.removeEventListener('drop', loslassen, true);
        document.removeEventListener('dragend', loslassen, true);
        loslassKlangRef.current = null;
      };
      function loslassen(ev) {
        abraeumen();
        const gelandet = ev.type === 'drop';
        const t0 = performance.now();   // vor den Griffen der Ablage (Erfassungsphase)
        setTimeout(() => {
          if (!gelandet && frischAusBox) return;
          // Hat die Ablage (Hand, Stapel, Umsortieren) seit dem Loslassen selbst ein `draw` gespielt, ist DAS der Klang — nicht zweimal.
          if ((window._ppDrawT || 0) >= t0) return;
          window.playCardDragSFX?.('reorder');
        }, 0);
      }
      document.addEventListener('drop', loslassen, true);
      document.addEventListener('dragend', loslassen, true);
      loslassKlangRef.current = abraeumen;
    }
    if (boxKlangRef.current) boxKlangRef.current();
    if (handIdx == null && !source && !handSource) {
      let gelandet = false;
      const sahDrop = () => { gelandet = true; };
      const ende = () => {
        document.removeEventListener('drop', sahDrop, true);
        document.removeEventListener('dragend', ende, true);
        boxKlangRef.current = null;
        if (!gelandet && window.playSFX) window.playSFX('discard', { dedupe: 60 });
      };
      document.addEventListener('drop', sahDrop, true);
      document.addEventListener('dragend', ende, true);
      // Falls `dragend` nie ankommt (Quelle aus dem DOM): beim naechsten
      // Zug still abraeumen, ohne Klang.
      boxKlangRef.current = () => {
        document.removeEventListener('drop', sahDrop, true);
        document.removeEventListener('dragend', ende, true);
        boxKlangRef.current = null;
      };
    }
  }, [riegelSpaeter]);
  /**
   * Override the native HTML5 drag image with a fixed-size card preview.
   * Without this, the browser auto-generates the drag ghost from the
   * source element — and since gallery cards are now 3-per-row (~115px
   * wide) but in-hand / on-board cards are 48–60px, the ghost was much
   * larger than the destination slot. Sized to match `.pz-touch-drag-
   * ghost` (60×84) so the desktop ghost is visually consistent with
   * the existing mobile-touch ghost.
   *
   * Implementation: builds a transient absolutely-positioned <div>
   * with a card image, attaches it to body (off-viewport so it doesn't
   * flicker), calls `setDragImage`, then schedules removal on next
   * tick — by which point the browser has already cached the image.
   */
  const setDragGhost = useCallback((e, cardName) => {
    if (!e?.dataTransfer?.setDragImage) return;
    // ★★ v1228 (Als Befund 18.9.: „spezifisch im Puzzle-Editor und
    // spezifisch NUR Diamond-Rare-Karten werden beim Drag/Drop deutlich
    // UEBER dem Cursor angezeigt").
    //
    // Die Handreihen riefen diesen Helfer gar nicht — der Browser baute
    // sein Ziehbild dann selbst aus dem Quellelement. Fuer eine normale
    // Karte passt das ungefaehr; eine Diamond Rare traegt aber einen
    // pulsierenden Schein (`box-shadow` bis 12 px, im Hover 20/40 px),
    // und der gehoert zum gemalten Umfang. Das Abbild wurde dadurch
    // deutlich hoeher als die Karte, der Zeiger sass entsprechend weit
    // unten darin — die Karte stand ueber ihm. Secret Rares traf es
    // schwaecher, deshalb fiel es nur bei Diamond auf.
    //
    // Jetzt bekommt JEDER Zug dasselbe gebaute Bild (ohne Schein) — und
    // den Griffpunkt gleich mit: gemessen ueber den Layout-Kasten
    // (`offsetLeft/Top/Width/Height`), der von Hover-Vergroesserung und
    // Neigung unberuehrt bleibt.
    //
    // ★ v1236 (Als Befund 19.9.: „die Karten sollen auch, waehrend sie
    // gedraggt werden, noch scaled-up sein"): das Bild war auf feste
    // 60x84 geschnuert und damit deutlich kleiner als die Karte, die
    // man gerade greift. Es nimmt jetzt die GROESSE DER QUELLKARTE
    // (`offsetWidth/Height`, vom Transform unberuehrt) — Galerie, Hand,
    // Vorrat und Brettzonen bringen damit jeweils ihr eigenes Mass mit,
    // und kuenftige Aenderungen am Kartenmass wirken hier von selbst.
    const q = e.currentTarget;
    // ★ v1242: die sichtbare Karte, nicht der Platz — im Editor ist der
    // Platz seit heute schrumpfbar (Ueberdeckung), die Karte darin
    // behaelt ihre Breite.
    const sicht = (q && q.querySelector && q.querySelector('.pz-hand-card-inner')) || q;
    // ★ v1256 (Als Vorgabe 19.9.: „beim Drag/Drop ist die Karte zu gross
    // fuer die deutlich kleineren Board-Zonen — mach sie ~25 % kleiner").
    // Das Ziehbild ist eine VORSCHAU auf das Ablegen, nicht auf die
    // Quelle; drei Viertel der Quellgroesse liegen zwischen Handmass und
    // Zonenmass und passen an beiden Enden.
    const ZIEH_ANTEIL = 0.75;
    const gb = (sicht && sicht.offsetWidth > 0) ? Math.round(sicht.offsetWidth * ZIEH_ANTEIL) : 60;
    const gh = (sicht && sicht.offsetHeight > 0) ? Math.round(sicht.offsetHeight * ZIEH_ANTEIL) : 84;
    let hx = gb / 2, hy = gh / 2;
    if (q && q.offsetParent) {
      const er = q.offsetParent.getBoundingClientRect();
      const links = er.left + q.offsetLeft - (q.offsetParent.scrollLeft || 0);
      const oben  = er.top  + q.offsetTop  - (q.offsetParent.scrollTop  || 0);
      if (q.offsetWidth > 0 && q.offsetHeight > 0) {
        hx = Math.max(0, Math.min(gb, ((e.clientX - links) / q.offsetWidth) * gb));
        hy = Math.max(0, Math.min(gh, ((e.clientY - oben) / q.offsetHeight) * gh));
      }
    }
    const ghost = document.createElement('div');
    ghost.id = 'pz-drag-ghost';
    // ★ Ruckel-Fix (Als Verdacht 6.10.): die Karte wandert per
    // `transform` (nur Compositor, kein Layout) statt per `left`/`top`.
    // `will-change` legt sie auf eine eigene Ebene, damit der Schatten
    // nicht bei jeder Bewegung neu gemalt wird.
    ghost.style.cssText = `position:fixed;left:0;top:0;transform:translate(${Math.round(e.clientX - hx)}px,${Math.round(e.clientY - hy)}px);will-change:transform;width:${gb}px;height:${gh}px;border:2px solid var(--accent,#66b6ff);border-radius:4px;background:var(--bg3,#222);overflow:hidden;pointer-events:none;z-index:100000;box-sizing:border-box;box-shadow:0 4px 14px rgba(0,0,0,.55);`;
    const url = cardImageUrl(cardName);
    // ★ Ziehbild OHNE Nachladen: das Browser-Ziehbild wird im Moment von
    // `setDragImage` aufgenommen. Ein frisch erzeugtes <img> ist dann noch
    // nicht geladen/dekodiert (`complete: false`, gemessen) — die Karte im
    // Ziehbild blieb leer. Die gezogene Karte zeigt ihr Bild aber schon;
    // deshalb wird DAS (fertig dekodierte) Bild synchron auf ein Canvas
    // gemalt, das sofort gerendert wird.
    const quellBild = q && q.querySelector ? q.querySelector('img') : null;
    if (quellBild && quellBild.complete && quellBild.naturalWidth > 0) {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const cv = document.createElement('canvas');
      cv.width = Math.round(gb * dpr); cv.height = Math.round(gh * dpr);
      cv.style.cssText = 'width:100%;height:100%;display:block;';
      const cx = cv.getContext('2d');
      cx.imageSmoothingEnabled = false;
      // object-fit: cover — mittig zuschneiden
      const sw = quellBild.naturalWidth, sh = quellBild.naturalHeight;
      const ziel = cv.width / cv.height, quelle = sw / sh;
      let sx = 0, sy = 0, sbw = sw, sbh = sh;
      if (quelle > ziel) { sbw = sh * ziel; sx = (sw - sbw) / 2; } else { sbh = sw / ziel; sy = (sh - sbh) / 2; }
      cx.drawImage(quellBild, sx, sy, sbw, sbh, 0, 0, cv.width, cv.height);
      ghost.appendChild(cv);
    } else if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.draggable = false;
      ghost.appendChild(img);
    } else {
      ghost.textContent = cardName;
      ghost.style.color = '#fff';
      ghost.style.fontSize = '8px';
      ghost.style.padding = '4px';
    }
    // ★ EIGENES Ziehbild statt des nativen: Opera/Chromium zeigte das per
    // `setDragImage` gesetzte Bild im Puzzle-Editor nicht (der Deck-Editor, der
    // das native Quellbild nimmt, funktionierte). Deshalb bekommt der Browser
    // nur ein unsichtbares 1x1-Bild, und die Karte folgt dem Zeiger als
    // gewoehnliches DOM-Element (position:fixed, ohne Mausfang) — das malt
    // jeder Browser gleich. Nachgefuehrt ueber `dragover`/`drag`, entfernt bei
    // `dragend`/`drop`.
    document.getElementById('pz-drag-ghost')?.remove();
    document.body.appendChild(ghost);
    const leer = document.createElement('div');
    leer.style.cssText = 'position:absolute;top:-1000px;left:-1000px;width:1px;height:1px;opacity:0;';
    document.body.appendChild(leer);
    e.dataTransfer.setDragImage(leer, 0, 0);
    setTimeout(() => { try { document.body.removeChild(leer); } catch {} }, 0);
    // `dragover` UND `drag` melden dieselbe Bewegung; geschrieben wird
    // hoechstens einmal je Bild, im `requestAnimationFrame` — also NACH
    // den Messungen der Ablage-Horcher im selben Ereignis. Ein Schreiben
    // mitten im Ereignis liesse deren `getBoundingClientRect` jedes Mal
    // ein frisches Layout erzwingen.
    let px = 0, py = 0, rahmen = 0;
    const setze = () => { rahmen = 0; ghost.style.transform = `translate(${px}px,${py}px)`; };
    const folge = (ev) => {
      if (!ev.clientX && !ev.clientY) return;          // Firefox: `drag` meldet 0/0
      px = Math.round(ev.clientX - hx);
      py = Math.round(ev.clientY - hy);
      if (!rahmen) rahmen = requestAnimationFrame(setze);
    };
    const ende = () => {
      if (rahmen) { cancelAnimationFrame(rahmen); rahmen = 0; }
      document.removeEventListener('dragover', folge, true);
      document.removeEventListener('drag', folge, true);
      document.removeEventListener('dragend', ende, true);
      document.removeEventListener('drop', ende, true);
      try { ghost.remove(); } catch {}
    };
    document.addEventListener('dragover', folge, true);
    document.addEventListener('drag', folge, true);
    document.addEventListener('dragend', ende, true);
    document.addEventListener('drop', ende, true);
  }, []);
  const onDragEnd = useCallback(() => { ziehRiegelLoesen(); setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false); dragEntityData.current = null;
    // ★ v1210: Neigung zuruecknehmen. Am Ziehende UND nicht erst beim
    // Ablegen — ein abgebrochener Zug (Escape, Ablegen ins Leere) laeuft
    // nur hier durch, und die Hand bliebe sonst schief stehen.
    window.clearHandTilt?.(document.querySelectorAll('.pz-hand-card'));
  }, [ziehRiegelLoesen]);
  // Silently clear a zone (no return to hand — used when moving between zones)
  const clearZone = useCallback((zt, si, hi, slot) => {
    if (zt === 'hero') updatePlayer(si, (p) => { p.heroes[hi] = null; p.abilityZones[hi] = [[], [], []]; p.supportZones[hi] = [[], [], []]; p.surpriseZones[hi] = []; if (p.islandZoneCount) p.islandZoneCount[hi] = 0; return p; });
    // ★ Als Vorgabe 27.10.: beim Zonenwechsel einer Ability wandert nur die OBERSTE Kopie (Stufe − 1), nicht der ganze Stapel.
    else if (zt === 'ability') updatePlayer(si, (p) => { const z = p.abilityZones[hi][slot] || []; p.abilityZones[hi][slot] = z.length > 1 ? z.slice(0, -1) : []; return p; });
    else if (zt === 'support') updatePlayer(si, (p) => {
      // Ability-Stapel in einer Support Zone (Xal, Xalibur): ebenso nur die oberste Kopie.
      const stapel = p.supportZones[hi][slot] || [];
      if (stapel.length > 1 && stapel.every(n => getCard(n)?.cardType === 'Ability')) { p.supportZones[hi][slot] = stapel.slice(0, -1); return p; }
      // Alice-Stapel gleichnamiger Creatures: ebenso nur die oberste Kopie.
      if (istKreaturStapel(stapel)) { p.supportZones[hi][slot] = stapel.slice(0, -1); return p; }
      const removedCard = p.supportZones[hi][slot]?.[0];
      p.supportZones[hi][slot] = [];
      // Clear creature metadata for this slot
      if (p._customSupportHp?.[hi]) p._customSupportHp[hi][slot] = null;
      if (p._creatureStatuses) delete p._creatureStatuses[hi + '-' + slot];
      if (removedCard === 'Flying Island in the Sky') {
        const ic = (p.islandZoneCount || [0,0,0])[hi] || 0;
        const rm = Math.min(2, ic);
        if (rm > 0) { p.supportZones[hi].splice(p.supportZones[hi].length - rm, rm); p.islandZoneCount[hi] = ic - rm; }
      }
      return p;
    });
    else if (zt === 'surprise') updatePlayer(si, (p) => { p.surpriseZones[hi] = []; return p; });
    // ★ v1051: `clearZone` raeumt die QUELLE eines Zonenwechsels. Bei
    // einem Area-Stapel darf das nur den bewegten Platz treffen — ein
    // `() => []` haette beim Verschieben einer von drei Areas die
    // anderen beiden mitgeloescht.
    else if (zt === 'area') updateArea(si, (prev) => prev.filter((_, i) => i !== slot));
    else if (zt === 'permanent') updatePlayer(si, (p) => { p.permanents.splice(slot, 1); return p; });
  }, [updatePlayer, updateArea, getCard, istKreaturName]);

  const handleDrop = useCallback((zt, si, hi, slot) => {
    if (dragCardName == null) return;
    if (!canDrop(dragCardName, zt, si, hi, slot)) return;
    // Same-zone drop (e.g. dragging a hero back onto its own zone): no-op.
    // Skipping this is critical — otherwise clearZone + placeHero would
    // wipe the hero's ability/support zones and play a stray placement SFX.
    if (dragSource && dragSource.zt === zt && dragSource.si === si && dragSource.hi === hi && dragSource.slot === slot) {
      setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); setDragOverZone(null); dragEntityData.current = null;
      return;
    }
    // Alice-Stapel: die Werte des Ziel-Platzes (HP/Status der ersten Kopie) bleiben — die gezogene Kopie bringt ihre nicht mit.
    const stapeltAufZiel = zt === 'support' && kreaturStapeltHier(dragCardName, si, hi, slot);
    const entityData = stapeltAufZiel ? null : dragEntityData.current;
    // Remove from source first (board zone or hand)
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    entferneAusHandquelle(dragHandSource, dragHandIdx);
    // Place in target
    if (zt === 'hero') placeHero(dragCardName, si, hi);
    else if (zt === 'ability') placeAbility(dragCardName, si, hi, slot, dragSource || null);
    else if (zt === 'support') placeSupport(dragCardName, si, hi, slot);
    else if (zt === 'surprise') placeSurprise(dragCardName, si, hi);
    else if (zt === 'area') placeArea(dragCardName, si);
    else if (zt === 'permanent') placePermanent(dragCardName, si);
    // Restore entity metadata from drag source
    if (entityData) {
      if (zt === 'hero' && entityData.type === 'hero') {
        updatePlayer(si, (p) => {
          if (p.heroes[hi]) {
            p.heroes[hi].hp = entityData.data.hp;
            p.heroes[hi].maxHp = entityData.data.maxHp;
            p.heroes[hi].atk = entityData.data.atk;
            // Hulijing: die aufliegende Kreatur zieht mit dem Helden um (und bleibt nicht am Platz zurück).
            if (entityData.data.heldKreatur && entityData.data.hp > 0) p.heroes[hi].heldKreatur = { name: entityData.data.heldKreatur.name };
            else delete p.heroes[hi].heldKreatur;
            if (entityData.data.hp <= 0) {
              p.heroes[hi].statuses = {};
              p.heroes[hi].buffs = undefined;
            } else {
              p.heroes[hi].statuses = entityData.data.statuses || {};
              if (entityData.data.buffs) p.heroes[hi].buffs = entityData.data.buffs;
            }
          }
          return p;
        });
      } else if (zt === 'support' && entityData.type === 'support') {
        updatePlayer(si, (p) => {
          if (entityData.data.customHp != null) {
            if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
            p._customSupportHp[hi][slot] = entityData.data.customHp;
          }
          if (entityData.data.statuses) {
            if (!p._creatureStatuses) p._creatureStatuses = {};
            p._creatureStatuses[hi + '-' + slot] = entityData.data.statuses;
          }
          return p;
        });
      }
    }
    setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); setDragOverZone(null); dragEntityData.current = null;
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, canDrop, clearZone, placeHero, placeAbility, placeSupport, placeSurprise, placeArea, placePermanent, removeFromHand, removeFromOppHand, entferneAusHandquelle, updatePlayer, kreaturStapeltHier]);

  // ══ MAGNETISCHE ABLAGE (v1452) ══════════════════════════════════
  // Als Befund 27.9.: „Im Puzzle-Editor sind die Board-Zonen so klein,
  // dass es schwierig sein kann, dort Karten reinzuplatzieren. Die
  // Drop-Zonen fuer Karten muessten deutlich groesser sein als die
  // sichtbaren Kartenzonen selbst."
  //
  // Bis hier trug jede Zone ihre eigenen Ablage-Griffe; getroffen wurde
  // nur, was exakt unter dem Zeiger lag. Jetzt faengt `.pz-board-wrap`
  // jeden Zug ab, den kein anderes Ziel (Hand, Stapel, Vorrat,
  // Permanents) genommen hat, und sucht die NAECHSTE Zone, die die
  // Karte auch annimmt:
  //   ① Liegt der Zeiger auf einer passenden Zone, ist sie es — genau
  //     wie bisher.
  //   ② Sonst gewinnt die passende Zone mit dem kleinsten Abstand vom
  //     Zeiger zu ihrem Kasten, sofern er hoechstens `MAGNET_ANTEIL`
  //     ihrer groesseren Seite betraegt.
  // „Naechste passende" statt „vergroesserter Kasten": vergroesserte
  // Kaesten wuerden einander ueberlappen, und dann entschiede die
  // DOM-Reihenfolge. So teilt sich die Luecke zwischen zwei Zonen von
  // selbst in der Mitte — und eine Zone, die die Karte ohnehin abweist
  // (Creature ueber einer Ability-Zone), leitet an die passende daneben
  // weiter, statt den Zug zu schlucken. Welche Zone gemeint ist, zeigt
  // wie bisher ihr Leuchten (`hl`).
  //
  // Gemessen wird mit `getBoundingClientRect` — das liefert den
  // PROJIZIERTEN Kasten auf der gekippten Brettebene, also genau das,
  // was man sieht. Rund 60 Zonen je `dragover` sind billig; es wird
  // nichts geschrieben, nur gelesen.
  const MAGNET_ANTEIL = 0.75;
  /** Die aeusserste Zonen-Huelle — Area-Stapelkarten tragen ihre eigene
   *  Kennung, abgelegt wird aber auf der Huelle (siehe `pz-area-zone`). */
  const zonenHuelle = (el) => {
    let z = el?.closest?.('[data-pz-zone]') || null;
    while (z && z.parentElement) {
      const aussen = z.parentElement.closest('[data-pz-zone]');
      if (!aussen) break;
      z = aussen;
    }
    return z;
  };
  const zonenSchluessel = (key) => {
    const [si, zt, hi, slot] = key.split('-');
    return { zt, si: parseInt(si), hi: parseInt(hi), slot: parseInt(slot) };
  };
  const magnetZiel = (x, y, cardName, trefferEl) => {
    if (cardName == null) return null;
    const wrap = boardWrapRef.current;
    if (!wrap) return null;
    const passt = (key) => {
      const z = zonenSchluessel(key);
      return canDrop(cardName, z.zt, z.si, z.hi, z.slot);
    };
    const direkt = zonenHuelle(trefferEl);
    if (direkt && wrap.contains(direkt) && passt(direkt.dataset.pzZone)) return direkt.dataset.pzZone;
    let bestKey = null, bestAbst = Infinity, bestMitte = Infinity;
    for (const el of wrap.querySelectorAll('[data-pz-zone]')) {
      if (zonenHuelle(el) !== el) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const abst = Math.hypot(dx, dy);
      if (abst > MAGNET_ANTEIL * Math.max(r.width, r.height)) continue;
      // Gleichstand (Zeiger in zwei projizierten Kaesten zugleich):
      // die Zone, deren Mitte naeher liegt.
      const mitte = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
      if (abst > bestAbst || (abst === bestAbst && mitte >= bestMitte)) continue;
      const key = el.dataset.pzZone;
      if (!passt(key)) continue;
      bestKey = key; bestAbst = abst; bestMitte = mitte;
    }
    return bestKey;
  };
  magnetZielRef.current = magnetZiel;
  // Die Griffe an `.pz-board-wrap`. Was ein anderes Ziel schon
  // angenommen hat (`preventDefault` in Hand, Stapel, Vorrat,
  // Permanents), bleibt dessen Sache.
  const brettDragOver = (e) => {
    if (e.nativeEvent.defaultPrevented || dragCardName == null) return;
    const key = magnetZiel(e.clientX, e.clientY, dragCardName, e.target);
    if (key) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
    setDragOverZone(key);
  };
  const brettDragLeave = (e) => {
    // Kindwechsel ist kein Verlassen (siehe eigene Hand).
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragOverZone(null);
  };
  const brettDrop = (e) => {
    if (e.nativeEvent.defaultPrevented || dragCardName == null) return;
    const key = magnetZiel(e.clientX, e.clientY, dragCardName, e.target);
    if (!key) return;
    e.preventDefault();
    setDragOverZone(null);
    const z = zonenSchluessel(key);
    handleDrop(z.zt, z.si, z.hi, z.slot);
  };

  // Drop onto player hand zone
  /**
   * ★ Als Vorgabe 28.8.: die zweigeteilte Hand erscheint im Editor,
   * „solange Ascended Crestina auf meiner Seite ist".
   *
   * Im SPIEL haengt der Kasten dagegen daran, ob Karten drin liegen —
   * dort waere ein leerer Kasten nur verlorene Handbreite. Im Editor
   * ist es umgekehrt: ohne leeren Kasten gaebe es keine Stelle, an der
   * die erste Karte abgelegt werden koennte.
   */
  const CRESTINA_ASC = 'True Fairy Crestina, the Primordial Goddess';
  // ★ Helden sind auch im Editor OBJEKTE:
  //   `p.heroes[hi] = { name, hp, maxHp, atk, baseAtk, statuses }`
  // Ich hatte das aus der LEERVORLAGE `heroes: [null, null, null]`
  // falsch geschlossen und auf einen Namensvergleich umgestellt —
  // damit war die Bedingung immer falsch und der Kasten nie zu sehen
  // (Als Befund 28.8.). Eine Vorlage sagt, was drinsteht, wenn NICHTS
  // da ist; die Form steht an der ZUWEISUNG.
  const zeigeVorrat = (players[0]?.heroes || []).some(h => h?.name === CRESTINA_ASC);
  // ★ 28.8. (Als Befund): dasselbe fuer die GEGNERSEITE. Der Editor
  // stellt beide Seiten auf, also braucht auch der Gegner seinen
  // Vorrat — sonst laesst sich der Fall „Gegner spielt Crestina" gar
  // nicht aufsetzen.
  const zeigeVorratOpp = (players[1]?.heroes || []).some(h => h?.name === CRESTINA_ASC);

  /**
   * Zielposition aus der Zeigerlage — dieselbe Rechnung wie im Spiel
   * (`calcDropIdx`): links der Mitte eines Platzes einfuegen, sonst
   * dahinter.
   */
  /**
   * ★ 28.8., Als Befund: „die Luecke erscheint bei der Hand immer ganz
   * links". Ursache war der Selektor `.pz-hand > .pz-hand-cards` —
   * `querySelector` liefert den ERSTEN Treffer im Dokument, und das
   * ist die GEGNERhand, die weiter oben gerendert wird. Gemessen
   * wurden also fremde Kartenpositionen.
   *
   * Jetzt ueber die eindeutigen Datenanker `data-pz-hand`, die es
   * ohnehin schon gibt. Strukturpfade wie `A > B` sind hier
   * gefaehrlich, weil dieselbe Struktur dreimal vorkommt.
   */
  const tropfIndex = useCallback((mouseX, sel) => {
    // ★ 28.8.: LIVE gemessen, exakt wie `calcDropIdx` im Spiel — und
    // ohne Notbehelf. Hier stand ein Einfrieren der Positionen gegen
    // das Flackern; das war Symptombehandlung. Die Ursache lag im
    // Styling (starre Plaetze + `overflow-x: auto`), und seit die
    // Plaetze wie im Spiel schrumpfen, verschiebt die Luecke nichts
    // mehr. Eine Rueckkopplung kann so gar nicht erst entstehen.
    // ★★ v1218: Die Rechnung liegt jetzt in app-shared und wird vom
    // Duell MITBENUTZT — vorher stand sie hier ein zweites Mal.
    return window.handDropIndex?.(sel, mouseX, {
      slots: '.pz-hand-card', skip: '.pz-hand-card-dragging',
    }) ?? 0;
  }, []);

  /**
   * Umsortieren innerhalb EINER Haelfte.
   *
   * ★ 28.8., Als Befund: „ganz nach rechts geht nicht". Ursache waren
   * ZWEI Index-Raeume, die ich vermischt hatte. `tropfIndex` zaehlt
   * OHNE die gezogene Karte (der Selektor schliesst sie aus), liefert
   * also 0..n-1. Meine Umsortierung rechnete zusaetzlich `-1` ab dem
   * Ursprung — damit war die letzte Position unerreichbar.
   *
   * Das Spiel macht es genau umgekehrt und richtig: hier KEINE
   * Anpassung (die Karte ist ja schon herausgenommen, das Array steht
   * bereits im selben Raum), dafuer `+1` in der ANZEIGE, wo sie noch
   * drinsteht.
   */
  const sortiereUm = useCallback((zone, vonIdx, nachIdx) => {
    if (vonIdx == null || nachIdx == null) return;
    // ★★ v1218: gemeinsame Bewegung (app-shared), gleiche Index-Raeume
    // wie im Duell.
    const misch = (arr) => window.handMove(arr, vonIdx, nachIdx);
    // Vier Haelften: eigene Hand/Vorrat und dieselben beim Gegner.
    if (zone === 'hand') { setHand(prev => misch(prev)); setHandLv(prev => lvUmsortieren(prev, vonIdx, nachIdx, hand.length)); }
    else if (zone === 'oppHand') { setOppHand(prev => misch(prev)); setOppHandLv(prev => lvUmsortieren(prev, vonIdx, nachIdx, oppHand.length)); }
    else if (zone === 'oppCreation') updatePlayer(1, pp => { pp.creationZone = misch(pp.creationZone || []); return pp; });
    else updatePlayer(0, pp => { pp.creationZone = misch(pp.creationZone || []); return pp; });
    invalidate();
  }, [updatePlayer, invalidate, hand.length, oppHand.length]);

  const handleHandDrop = useCallback((e) => {
    e.preventDefault();
    if (dragCardName == null) return;
    // ★ 28.8. (Als Vorgabe, Nachtrag): Vorrat → Hand. Im EDITOR
    // duerfen Karten die Haelfte wechseln; im Spiel bleibt die
    // Trennung eine Regel. Der Editor stellt einen Zustand her, er
    // spielt ihn nicht.
    if (dragHandSource === 'creation' && dragHandIdx != null) {
      const name = dragCardName;
      removeFromCreation(dragHandIdx);
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="hand"]');
      setHand(prev => { const n = [...prev]; n.splice(ziel, 0, name); return n; });
      setHandLv(prev => lvEinfuegen(prev, ziel));
      if (window.playSFX) window.playSFX('draw');
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    // ★ 28.8.: Zug aus der eigenen Hand ist kein No-op mehr, sondern
    // ein Umsortieren an die Zeigerposition (Als Vorgabe).
    if (dragHandSource === 'hand' && dragHandIdx != null) {
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="hand"]');
      sortiereUm('hand', dragHandIdx, ziel);
      window.playCardDragSFX?.('reorder');
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    const noop = false;
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    // From oppHand → remove from there and add here
    if (dragHandSource === 'oppHand' && dragHandIdx != null) { removeFromOppHand(dragHandIdx); setHand(prev => [...prev, dragCardName]); }
    // From board or gallery → add to hand
    else if (dragHandIdx == null) setHand(prev => [...prev, dragCardName]);
    // From own hand → no-op (reorder not needed)
    if (!noop && window.playSFX) window.playSFX('draw');
    setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); setDragOverZone(null); dragEntityData.current = null;
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, clearZone, removeFromOppHand, tropfIndex, sortiereUm]);

  /**
   * Ablegen im Vorrat („Creation Zone", True Fairy Crestina).
   *
   * Gleiche Bauform wie `handleHandDrop`, nur mit anderem Ziel — und
   * bewusst OHNE Weg zwischen Hand und Vorrat: Als Regel 28.8. sagt
   * „nicht zwischen beiden Piles wechseln". Eine Karte aus der Hand
   * landet hier also NICHT; sie muss aus der Galerie oder vom Brett
   * kommen.
   */
  const handleCreationDrop = useCallback((e) => {
    e.preventDefault();
    if (dragCardName == null) return;
    // Zug aus dem eigenen Vorrat: umsortieren (Als Vorgabe 28.8.).
    if (dragHandSource === 'creation' && dragHandIdx != null) {
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="creationZone"]');
      sortiereUm('creation', dragHandIdx, ziel);
      if (window.playSFX) window.playSFX('ui_click', { dedupe: 80 });
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    if (dragHandSource === 'hand' && dragHandIdx != null) {
      // ★ 28.8. (Als Vorgabe, Nachtrag): Hand → Vorrat ist im EDITOR
      // erlaubt. Im Spiel bleibt die Trennung eine Regel; der Editor
      // stellt aber nur einen Zustand her, er spielt ihn nicht.
      const name = dragCardName;
      removeFromHand(dragHandIdx);
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="creationZone"]');
      updatePlayer(0, pp => {
        const n = [...(pp.creationZone || [])];
        n.splice(ziel, 0, name);
        pp.creationZone = n;
        return pp;
      });
      if (window.playSFX) window.playSFX('draw');
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    if (dragHandSource === 'oppHand' && dragHandIdx != null) removeFromOppHand(dragHandIdx);
    updatePlayer(0, pp => { pp.creationZone = [...(pp.creationZone || []), dragCardName]; return pp; });
    if (window.playSFX) window.playSFX('draw');
    setDragCardName(null); setDragHandIdx(null); setDragSource(null);
    setDragHandSource(null); setDragOverZone(null); dragEntityData.current = null;
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, clearZone, removeFromOppHand, updatePlayer, tropfIndex, sortiereUm]);

  /**
   * Ablegen im Vorrat des GEGNERS — gespiegelt zu `handleCreationDrop`
   * (Als Befund 28.8.: „das sollte gemirrored sein").
   */
  const handleOppCreationDrop = useCallback((e) => {
    e.preventDefault();
    if (dragCardName == null) return;
    const name = dragCardName;
    const fertig = (ziel) => {
      updatePlayer(1, pp => {
        const n = [...(pp.creationZone || [])];
        n.splice(ziel, 0, name);
        pp.creationZone = n;
        return pp;
      });
      if (window.playSFX) window.playSFX('draw');
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
    };
    const ziel = tropfIndex(e.clientX, '[data-pz-hand="oppCreationZone"]');
    if (dragHandSource === 'oppCreation' && dragHandIdx != null) {
      updatePlayer(1, pp => {
        pp.creationZone = (pp.creationZone || []).filter((_, i) => i !== dragHandIdx);
        return pp;
      });
      return fertig(ziel > dragHandIdx ? ziel - 1 : ziel);
    }
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    if (dragHandSource === 'oppHand' && dragHandIdx != null) removeFromOppHand(dragHandIdx);
    else if (dragHandSource === 'hand' && dragHandIdx != null) removeFromHand(dragHandIdx);
    else if (dragHandSource === 'creation' && dragHandIdx != null) removeFromCreation(dragHandIdx);
    fertig(ziel);
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, clearZone,
      removeFromOppHand, removeFromHand, updatePlayer, tropfIndex]);

  const removeFromOppCreation = useCallback((idx) => {
    updatePlayer(1, pp => {
      pp.creationZone = (pp.creationZone || []).filter((_, i) => i !== idx);
      return pp;
    });
  }, [updatePlayer]);

  const removeFromCreation = useCallback((idx) => {
    updatePlayer(0, pp => {
      pp.creationZone = (pp.creationZone || []).filter((_, i) => i !== idx);
      return pp;
    });
  }, [updatePlayer]);

  // Drop onto opponent hand zone
  const handleOppHandDrop = useCallback((e) => {
    e.preventDefault();
    if (dragCardName == null) return;
    // ★ 28.8.: gespiegelt zur eigenen Seite — Umsortieren und Wechsel
    // zwischen Gegnerhand und Gegner-Vorrat.
    if (dragHandSource === 'oppHand' && dragHandIdx != null) {
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="oppHand"]');
      sortiereUm('oppHand', dragHandIdx, ziel);
      if (window.playSFX) window.playSFX('ui_click', { dedupe: 80 });
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    if (dragHandSource === 'oppCreation' && dragHandIdx != null) {
      const name = dragCardName;
      updatePlayer(1, pp => {
        pp.creationZone = (pp.creationZone || []).filter((_, i) => i !== dragHandIdx);
        return pp;
      });
      const ziel = tropfIndex(e.clientX, '[data-pz-hand="oppHand"]');
      setOppHand(prev => { const n = [...prev]; n.splice(ziel, 0, name); return n; });
      setOppHandLv(prev => lvEinfuegen(prev, ziel));
      if (window.playSFX) window.playSFX('draw');
      setDragCardName(null); setDragHandIdx(null); setDragSource(null);
      setDragHandSource(null); setDragOverZone(null); setDropGap(null); setZiehLaeuft(false);
      dragEntityData.current = null;
      return;
    }
    const noop = false;
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    // From player hand → remove from there and add here
    if (dragHandSource === 'hand' && dragHandIdx != null) { removeFromHand(dragHandIdx); setOppHand(prev => [...prev, dragCardName]); }
    // From board or gallery → add to opp hand
    else if (dragHandIdx == null) setOppHand(prev => [...prev, dragCardName]);
    // From own oppHand → no-op (reorder not needed)
    if (!noop && window.playSFX) window.playSFX('draw');
    setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); setDragOverZone(null); dragEntityData.current = null;
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, clearZone, removeFromHand, tropfIndex, sortiereUm, updatePlayer]);

  // ── Pile zone helpers ──
  /** Stapel oeffnen — mit Klang. Der Klick war bisher stumm, obwohl
   *  das Schliessen laengst `ui_cancel` spielt (Als Report 16.8.). */
  const oeffneStapel = useCallback((ziel) => {
    if (window.playSFX) window.playSFX('ui_click', { volume: 0.5 });
    setViewPile(ziel);
  }, []);

  const handlePileDrop = useCallback((e, si, key) => {
    e.preventDefault(); setDragOverZone(null);
    if (dragCardName == null) return;
    if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot);
    entferneAusHandquelle(dragHandSource, dragHandIdx);
    // Deck und Trank-Deck werden vom Index 0 aus gezogen (`shift`): eine neu hineingezogene Karte kommt OBEN drauf, wird also als naechste
    // gezogen (Als Vorgabe 4.12.). Alle anderen Stapel haengen unten an (bei Ablage/Geloescht liegt die oberste Karte am Ende).
    const obenAuf = key === 'mainDeck' || key === 'potionDeck';
    updatePlayer(si, pp => { if (obenAuf) pp[key].unshift(dragCardName); else pp[key].push(dragCardName); return pp; });
    // Klangliche Rueckmeldung beim Ablegen (Als Vorgabe 16.8.): der
    // Editor war beim Ziehen komplett stumm. `placement` ist der
    // vorhandene „Karte liegt jetzt da"-Klang des Spiels; fuer die
    // Ablage-Stapel passt der Abwurf-Klang besser.
    if (window.playSFX) {
      const abwurf = key === 'discardPile' || key === 'deletedPile';
      window.playSFX(abwurf ? 'discard' : 'placement', { dedupe: 40 });
    }
    setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); dragEntityData.current = null;
  }, [dragCardName, dragHandIdx, dragHandSource, dragSource, clearZone, removeFromHand, removeFromOppHand, entferneAusHandquelle, updatePlayer]);

  const removePileCard = useCallback((si, key, idx) => {
    // Klang beim Entfernen per Rechtsklick (Als Befund 21.8.: in der
    // Ablage kam nichts). Hand und Gegnerhand hatten ihn schon direkt
    // am `onContextMenu`; hier sitzt er in der Funktion selbst, damit
    // JEDER Pile ihn bekommt — Ablage, Deck, Trankdeck, Geloeschtes.
    if (window.playSFX) window.playSFX('discard', { dedupe: 60 });
    updatePlayer(si, pp => { pp[key].splice(idx, 1); return pp; });
    // Auto-close if empty
    if (viewPile && viewPile.si === si && viewPile.key === key && players[si][key].length <= 1) setViewPile(null);
  }, [updatePlayer, viewPile, players]);

  const movePileCard = useCallback((si, key, fromIdx, toIdx) => {
    // Klang beim Umsortieren (Als Befund 10.10.: „Wenn man im Puzzle-Editor Karten im Deck per Drag/Drop umsortiert, gibt es kein Geräusch"): derselbe
    // Umsortier-Klang wie in der Hand (`playCardDragSFX('reorder')`) — für JEDEN Stapel (Deck, Ablage, Gelöscht, Trank-Deck, Coolness Stack …).
    window.playCardDragSFX?.('reorder');
    updatePlayer(si, pp => {
      const card = pp[key].splice(fromIdx, 1)[0];
      pp[key].splice(toIdx, 0, card);
      return pp;
    });
  }, [updatePlayer]);

  // ★ Umsortieren in der Stapelansicht per ZEIGER statt HTML5-Drag (Als Befund 4.12.: in Opera liess sich keine Karte mehr greifen). Der Browser-eigene
  // Zug haengt an Eigenheiten der Engine (Ziehquelle unter dem Druckpunkt, verschachtelte `draggable`-Elemente) und war hier nicht zuverlaessig; Zeigerereignisse
  // gelten ueberall gleich. Ein Zug beginnt erst nach 5 px Bewegung (Klick und Rechtsklick bleiben frei), das Ziehbild ist eine Pixelkarte mit hartem Rahmen
  // (kein Schatten), die Zielkarte bekommt einen harten Innenring (`outline`; ein aeusserer Ring wuerde von `content-visibility` abgeschnitten), am Rand scrollt die Liste mit.
  const [pileZug, setPileZug] = useState(null);   // { von, ziel } — Stapelindizes
  const pileZugStart = useCallback((e, si, key, idx) => {
    if (e.button !== 0 || e.pointerType === 'touch' || e.pointerType === 'pen') return;
    const quelle = e.currentTarget;
    const liste = quelle.closest('.pz-pile-liste');
    const r0 = quelle.getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY;
    let x = x0, y = y0, aktiv = false, ghost = null, ziel = idx, takt = 0;
    const zielAn = () => {
      const el = document.elementFromPoint(x, y);
      const k = el && el.closest ? el.closest('.pz-pile-card') : null;
      const n = k && k.dataset.pileIdx != null ? parseInt(k.dataset.pileIdx, 10) : null;
      if (n !== ziel) { ziel = n; setPileZug({ von: idx, ziel: n }); }
    };
    const setzeGhost = () => { if (ghost) ghost.style.transform = `translate(${Math.round(x - r0.width / 2)}px,${Math.round(y - r0.height / 2)}px)`; };
    const start = () => {
      aktiv = true;
      ghost = document.createElement('div');
      ghost.id = 'pz-drag-ghost';
      ghost.style.cssText = `position:fixed;left:0;top:0;width:${Math.round(r0.width)}px;height:${Math.round(r0.height)}px;border:2px solid var(--accent,#66b6ff);background:var(--bg3,#222);overflow:hidden;pointer-events:none;z-index:100000;box-sizing:border-box;`;
      const bild = quelle.querySelector('img');
      if (bild) { const c = bild.cloneNode(); c.draggable = false; c.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;image-rendering:pixelated;'; ghost.appendChild(c); }
      document.getElementById('pz-drag-ghost')?.remove();
      document.body.appendChild(ghost);
      setzeGhost();
      setPileZug({ von: idx, ziel: idx });
      // Rand-Bildlauf im Bildtakt, auch wenn der Zeiger still steht
      takt = setInterval(() => {
        if (!liste) return;
        const lr = liste.getBoundingClientRect();
        const d = y < lr.top + 36 ? -14 : (y > lr.bottom - 36 ? 14 : 0);
        if (d) { liste.scrollTop += d; zielAn(); }
      }, 33);
    };
    const bewegt = (ev) => {
      x = ev.clientX; y = ev.clientY;
      if (!aktiv) { if (Math.hypot(x - x0, y - y0) < 5) return; start(); }
      setzeGhost(); zielAn();
    };
    const auf = (fertig) => {
      document.removeEventListener('pointermove', bewegt, true);
      document.removeEventListener('pointerup', ende, true);
      document.removeEventListener('pointercancel', abbruch, true);
      document.removeEventListener('keydown', esc, true);
      clearInterval(takt);
      try { ghost?.remove(); } catch {}
      setPileZug(null);
      if (aktiv && fertig && ziel != null && ziel !== idx) movePileCard(si, key, idx, ziel);
    };
    const ende = () => auf(true);
    const abbruch = () => auf(false);
    const esc = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); auf(false); } };
    document.addEventListener('pointermove', bewegt, true);
    document.addEventListener('pointerup', ende, true);
    document.addEventListener('pointercancel', abbruch, true);
    document.addEventListener('keydown', esc, true);
  }, [movePileCard]);

  // ── Stat editor ──
  const [editStatuses, setEditStatuses] = useState({});
  const [editBuffs, setEditBuffs] = useState({});
  const [editBiomancyLevel, setEditBiomancyLevel] = useState(null);
  // Sleeping Beauty link target: slot index (0/1/2) of the linked
  // hero, or null when no link is set. The link is per-SLOT, not per-
  // hero name, so a hero swapped into the slot mid-puzzle inherits the
  // tether automatically (matches the in-game behavior).
  const [editLinkedHeroSlot, setEditLinkedHeroSlot] = useState(null);
  // For Dream-Landers Creatures: tracks which Hero (if any) is attached
  // to the Creature being edited. Null = no Hero attached.
  const [editAttachedHero, setEditAttachedHero] = useState(null);
  // For Cute Hydra: number of Head Counters on the creature being edited.
  // Null when the open editor target isn't a Cute Hydra.
  const [editHeadCounter, setEditHeadCounter] = useState(null);
  // For Cosmic Depths counter-consumers (Argos / Analyzer / Gatherer):
  // number of Change Counters this card starts the puzzle with. Argos is
  // a Hero (counters live on `hero._changeCounters`); Analyzer + Gatherer
  // are Creatures (counters live on `inst.counters.changeCounter` and
  // are puzzle-saved under `_creatureStatuses[hi-slot].changeCounter`).
  // Null when the open editor target isn't one of these cards.
  const [editChangeCounter, setEditChangeCounter] = useState(null);
  // For the Waflav archetype: number of Evolution Counters the Hero starts
  // the puzzle with. Lives on `hero._evolutionCounters` — same shape as
  // Argos' Change Counters. Null when the open editor target isn't a
  // Waflav form, so the section stays hidden.
  const [editEvolutionCounter, setEditEvolutionCounter] = useState(null);
  // Logan, the Investment Monkee: Invest Counters, die der Held beim
  // Puzzle-Start traegt. Liegen als `hero._investCounters` — gleiche
  // Form wie Evolution/Change Counters. Null fuer andere Helden, damit
  // der Abschnitt verborgen bleibt.
  const [editInvestCounter, setEditInvestCounter] = useState(null);
  // Serket, Dread of the Desert: Prey Counters (`hero._preyCounters`), gleiche Form wie Invest Counters. Null fuer andere Helden.
  const [editPreyCounter, setEditPreyCounter] = useState(null);
  // Cecilia, the Harrowing Crusader: „has been defeated at least once
  // this game" ist die Aufstiegsbedingung ihrer Ascension. Ohne
  // Setzmoeglichkeit liesse sich „Rescued Damsel Cecilia" im Puzzle
  // ueberhaupt nicht testen — dieselbe Begruendung wie bei Waflavs
  // Evolution Counters. Null fuer alle anderen Helden.
  const [editCeciliaDefeated, setEditCeciliaDefeated] = useState(null);
  // Hulijing, the Foxdemon (Welle 4): die Kreatur, die gerade AUF ihr liegt („Hero treated as a Creature", `hero.heldKreatur = { name }`). Der Server legt sie beim Puzzle-Start auf
  // (ohne Einsatz-Effekt, ohne Beschwörung) — sie gilt bis zum Zugende und wird dann gelöscht. '' = keine; null für alle anderen Helden.
  const [editHeldKreatur, setEditHeldKreatur] = useState(null);
  // Diamond, the Keeper of Peace: HP, die sie durch ihren eigenen Effekt
  // verloren hat (`hero._diamondSelfLoss`) — Aufstiegsbedingung von
  // „Diamond, the Bulwark of Peace" (150). Null fuer andere Helden.
  const [editDiamondLoss, setEditDiamondLoss] = useState(null);
  // v1143: Schadens-Historie (`hero._jeGetroffen`). Null = Abschnitt zu.
  const [editJeGetroffen, setEditJeGetroffen] = useState(null);
  // Kopfgeld-Marke (v904, Vena). Liegt als `hero._bountyBy` auf dem
  // MARKIERTEN Helden und traegt den Spielerindex der Jaegerin. Null
  // fuer jeden Helden, dessen Gegenseite keine Vena hat — dann bleibt
  // der Abschnitt zu.
  const [editBountyMark, setEditBountyMark] = useState(null);
  // For Charm of Balance: number of Balance Counters this Equipment starts
  // the puzzle with. Saved under `_creatureStatuses[hi-slot].balance` and
  // applied server-side as `inst.counters.balance` (alongside headCounter
  // and changeCounter). Null for non-Charm targets so the editor section
  // stays hidden.
  const [editBalanceCounter, setEditBalanceCounter] = useState(null);
  // Fun-Fun Circus: Applause Counter, mit denen eine BELIEBIGE Creature ins
  // Puzzle startet (`_creatureStatuses[hi-slot].applause` → `inst.counters.applause`).
  // Null fuer Nicht-Creatures, damit der Abschnitt verborgen bleibt. Ebenso null, solange keine Fun-Fun-Karte auf Hand oder Board liegt.
  const [editApplause, setEditApplause] = useState(null);
  // Fuer Bunny Bombs: Anzahl Bomb Counter, mit denen die Kreatur ins
  // Puzzle startet. Gespeichert unter `_creatureStatuses[hi-slot].bunnyBombCounter`,
  // serverseitig als `inst.counters.bunnyBombCounter` angewendet. Null fuer
  // andere Karten, damit der Abschnitt verborgen bleibt.
  const [editBunnyBombCounter, setEditBunnyBombCounter] = useState(null);
  // Demon Counter (v601): null = Abschnitt verborgen (keine Demon-Counter-Karte).
  const [editDemonCounter, setEditDemonCounter] = useState(null);
  const [editSkullCounter, setEditSkullCounter] = useState(null);   // Hot Skull Potato
  // GENERISCHE Counter (Skript-Deklaration `puzzleCounters`, `cards/effects/_puzzle-counters.js`): { [feld]: Anzahl } der gerade angeklickten Karte, null = keine deklarierten Counter.
  // `pzZaehlerReg` kommt von `GET /api/puzzle-counters` (Kartenname → [{ key, label, icon, max, hero }]).
  const [editGen, setEditGen] = useState(null);
  const [pzZaehlerReg, setPzZaehlerReg] = useState({});
  useEffect(() => { api('/puzzle-counters').then(d => setPzZaehlerReg(d?.counters || {})).catch(() => {}); }, []);
  const pzZaehlerDefs = useCallback((name, hero) => (pzZaehlerReg[name] || []).filter(d => !!d.hero === !!hero), [pzZaehlerReg]);
  // Infallible Oracle Pythia: Pythia Counter und das vorgemerkte Ziel der GEGENSEITE (`{ kind: 'hero', heroIdx } | { kind: 'creature', hi, slot }`), null für andere Karten.
  const [editPythiaCounter, setEditPythiaCounter] = useState(null);
  const [editPythiaPlan, setEditPythiaPlan] = useState(null);
  // Ancient Guardian Statue: 1-basierter Platz der von ihr gesuchten Handkarte in der Hand des Besitzers (0 = keine), null für andere Karten.
  const [editStatueSlot, setEditStatueSlot] = useState(null);
  // Puppets (v707): null = Editor ausgeblendet, sonst true/false.
  const [editLuckCounter, setEditLuckCounter] = useState(null);
  const [editPreserveCounter, setEditPreserveCounter] = useState(null);
  // For Sparkfly Queen: which sacrifice gifts (Architect / Attendant /
  // Worker) the Queen carries. Gifts are normally granted by Hive's Crown
  // when sacrificing a Sparkfly Creature; in puzzle mode the author can
  // pre-stamp any combination directly. Saved under
  // `_creatureStatuses[hi-slot]._sparkflyGiftFlags` and applied
  // server-side via `grantInheritedAbility` from `_sparkfly-shared`. Null
  // when the open editor target isn't a Sparkfly Queen.
  const [editSparkflyGifts, setEditSparkflyGifts] = useState(null);
  // For Anti Magic: the level (1/2/3) of Spell immunity it grants the
  // host Hero. Stored under `_creatureStatuses[hi-slot].antiMagicLevel`
  // and applied server-side as both `inst.counters.antiMagicLevel` AND
  // the host Hero's `buffs.magic_immune.level`, so the badge tooltip
  // and target-filter both use the authored level. Null when the open
  // editor target isn't an Anti Magic.
  const [editAntiMagicLevel, setEditAntiMagicLevel] = useState(null);
  // For Regeneration: the Support Magic level (1/2/3) the Spell is treated as — it heals 60/120/180 HP at the start of each of its owner's turns. Stored under
  // `_creatureStatuses[hi-slot].regenerationLevel` and applied server-side as `inst.counters.regenerationLevel` (the value the card's turn-start heal reads).
  // Null when the open editor target isn't a Regeneration.
  const [editRegenerationLevel, setEditRegenerationLevel] = useState(null);
  // Cards whose puzzle starting state can include Change Counters.
  // Hardcoded here because the script-side `cpuMeta.counterConsumer`
  // flag isn't reachable from the client; mirrors the convention used
  // for the Head-Counter / Sleeping-Beauty editors above.
  const COUNTER_CONSUMER_HEROES = new Set(['Argos, the Eye of the Cosmos']);
  // Waflav base form + all five Ascended forms. Matched via the card
  // database's `archetype` field rather than a hard-coded name list, so a
  // future sixth form works without touching the editor.
  const isWaflavHeroName = (name) => {
    if (!name) return false;
    const cd = getCard(name);
    return !!cd && cd.archetype === 'Waflav';
  };
  const COUNTER_CONSUMER_CREATURES = new Set([
    'Analyzer from the Cosmic Depths',
    'Gatherer from the Cosmic Depths',
  ]);
  /**
   * Alliance-Verbindung schreiben (v871). Gespeichert wird genau das,
   * was auch eine im Spiel gespielte Alliance in ihre Zaehler schreibt
   * — `allyOwner` / `allyHeroIdx` unter `_creatureStatuses`, wo der
   * Server sie beim Laden in die Instanz uebernimmt. Kein Sonderformat
   * fuer den Editor, sonst laufen Brett und Editor auseinander.
   */
  const setzeAllianz = useCallback((link, zielSi, zielHi) => {
    updatePlayer(link.si, (p) => {
      if (!p._creatureStatuses) p._creatureStatuses = {};
      const key = link.hi + '-' + link.slot;
      p._creatureStatuses[key] = {
        ...(p._creatureStatuses[key] || {}),
        allyOwner: zielSi, allyHeroIdx: zielHi,
      };
      return p;
    });
    // v872 (Als Befund): der Abschluss war stumm. `placement` ist der
    // Klang fuers Ablegen einer Karte und ging hier unter; `buff` ist
    // der aufsteigende Klang, den das Brett fuer „Verbindung steht"
    // ohnehin nutzt.
    if (window.playSFX) window.playSFX('buff', { volume: 1.1, dedupe: 0 });
  }, [updatePlayer]);

  /** Hook-Up Haunting: die zwei gewählten Helden (je einer pro Seite) an der Creature speichern — genau das liest der Server beim Laden. */
  const setzeSoulmates = useCallback((link, a, b) => {
    updatePlayer(link.si, (p) => {
      if (!p._creatureStatuses) p._creatureStatuses = {};
      const key = link.hi + '-' + link.slot;
      p._creatureStatuses[key] = {
        ...(p._creatureStatuses[key] || {}),
        soulmates: { a: { owner: a.si, heroIdx: a.hi }, b: { owner: b.si, heroIdx: b.hi } },
      };
      return p;
    });
    if (window.playSFX) window.playSFX('buff', { volume: 1.1, dedupe: 0 });
  }, [updatePlayer]);

  const openStatEditor = useCallback((si, zt, hi, slot) => {
    const p = players[si];
    // ── Klang beim Oeffnen (Als Vorgabe 18.8.) ────────────────────────
    // Das Schliessen klang schon (`ui_cancel`, Escape-Zweig), das
    // Oeffnen war stumm. Gegenstueck ist `ui_prompt_open` — derselbe
    // Klang, den das Brett fuer aufgehende Abfragen nutzt.
    // Bewusst NICHT hier oben abspielen, sondern erst, wenn wirklich
    // ein Editor aufgeht: beide Zweige unten steigen vorher aus, wenn
    // an der Stelle gar keine Karte liegt. Ein Klang fuer „nichts
    // passiert" waere schlimmer als gar keiner.
    const klangBeimOeffnen = () => {
      if (window.playSFX) window.playSFX('ui_prompt_open', { volume: 0.5 });
    };
    // ── ALLE OPTIONALEN ABSCHNITTE ZUERST ZURUECKSETZEN (Als Befund 17.8.) ──
    // Al: „man kann Charm of Balance im Puzzle-Editor Invest Counters
    // zuweisen" — die gibt es nur bei Logan. Ursache war kein falsches
    // Gate, sondern ALTZUSTAND: der Helden-Zweig setzt
    // `editInvestCounter`, der Support-Zweig setzte ihn nie zurueck.
    // Wer erst Logan und dann eine Support-Karte anklickte, sah dessen
    // Abschnitt weiter stehen.
    //
    // Jede Sichtbarkeit haengt an „!== null". Deshalb hier EINMAL alles
    // auf null, danach hydriert jeder Zweig nur, was zu seinem Ziel
    // gehoert. So kann kein kuenftiger Zaehler mehr durchsickern —
    // vorher haette ihn jeder Zweig einzeln abraeumen muessen, und genau
    // das wurde vergessen.
    setEditBiomancyLevel(null);
    setEditAttachedHero(null);
    setEditHeadCounter(null);
    setEditLinkedHeroSlot(null);
    setEditChangeCounter(null);
    setEditEvolutionCounter(null);
    setEditInvestCounter(null);
    setEditPreyCounter(null);
    setEditCeciliaDefeated(null);
    setEditHeldKreatur(null);
    setEditDiamondLoss(null);
    setEditJeGetroffen(null);
    setEditBalanceCounter(null);
    setEditApplause(null);
    setEditBunnyBombCounter(null);
    setEditDemonCounter(null);
    setEditSkullCounter(null);
    setEditGen(null);
    setEditPythiaCounter(null);
    setEditPythiaPlan(null);
    setEditStatueSlot(null);
    setEditSparkflyGifts(null);
    setEditAntiMagicLevel(null);
    setEditRegenerationLevel(null);
    if (zt === 'hero') {
      const h = p.heroes[hi]; if (!h) return;
      klangBeimOeffnen();
      setEditTarget({ si, zt, hi, slot });
      setEditHp(String(h.hp)); setEditMaxHp(String(h.maxHp)); setEditAtk(String(h.atk)); setEditSkin(h.skin || '');
      // Hydrate statuses, collapsing Death Knight's Bound-with-source
      // into the cosmetic `silenced` toggle so the editor doesn't
      // surface both rows for the same effect.
      const heroStatuses = { ...(h.statuses || {}) };
      const dkBound = heroStatuses.bound;
      const isDkBound = dkBound && (typeof dkBound === 'object')
        && dkBound.source === 'Skeleton Death Knight';
      if (isDkBound) {
        delete heroStatuses.bound;
        heroStatuses.silenced = true;
      }
      setEditStatuses(heroStatuses);
      setEditBuffs({ ...(h.buffs || {}) });
      // Argos starts the puzzle with N Change Counters — hydrate the
      // counter input from the saved hero state. Null for non-Argos
      // heroes so the editor section stays hidden.
      { const ds = pzZaehlerDefs(h.name, true); setEditGen(ds.length ? Object.fromEntries(ds.map(d => [d.key, Math.min(d.max, h[d.key] || 0)])) : null); }
      setEditChangeCounter(COUNTER_CONSUMER_HEROES.has(h.name)
        ? (h._changeCounters || 0)
        : null);
      setEditEvolutionCounter(isWaflavHeroName(h.name)
        ? (h._evolutionCounters || 0)
        : null);
      setEditInvestCounter(h.name === 'Logan, the Investment Monkee'
        ? (h._investCounters || 0)
        : null);
      setEditPreyCounter(h.name === 'Serket, Dread of the Desert'
        ? (h._preyCounters || 0)
        : null);
      setEditLuckCounter(puppetsInPlay([p]) ? (h._luckCounter || 0) : null);
      setEditPreserveCounter(null);
      setEditCeciliaDefeated(h.name === 'Cecilia, the Harrowing Crusader'
        ? !!h._ceciliaDefeatedOnce
        : null);
      setEditHeldKreatur(h.name === 'Hulijing, the Foxdemon' ? (h.heldKreatur?.name || '') : null);
      setEditDiamondLoss(h.name === 'Diamond, the Keeper of Peace'
        ? (h._diamondSelfLoss || 0)
        : null);
      setEditBountyMark(venaAufSeite(players[si === 0 ? 1 : 0])
        ? (h._bountyBy === (si === 0 ? 1 : 0))
        : null);
      // v1143: ohne gespeicherten Wert gilt ein Held unter Maximal-HP als
      // getroffen — dieselbe Regel wie im Server-Loader.
      setEditJeGetroffen(schadensHistorieImPuzzle(players, hand, oppHand)
        ? (typeof h._jeGetroffen === 'boolean' ? h._jeGetroffen : ((h.hp ?? 0) < (h.maxHp ?? h.hp ?? 0)))
        : null);
    } else if (zt === 'support') {
      const cards = p.supportZones[hi][slot]; if (!cards.length) return;
      const c = getCard(cards[0]);
      // v771: Eine ABILITY in einer Support Zone (Xal, Xalibur) hat gar
      // nichts zu bearbeiten — kein HP, keine Status, keine Buffs. Der
      // Klick soll deshalb NICHTS oeffnen statt einen leeren Dialog
      // (Als Befund 5.9.).
      const _genDefs = pzZaehlerDefs(cards[0], false);   // Karten mit deklarierten Countern öffnen den Dialog immer (auch Anhängsel/Abilities)
      if (c?.cardType === 'Ability' && !_genDefs.length) return;
      // ★★ v1221 (Als Befund 18.9.): DASSELBE FUER ATTACHMENTS. „Es gibt
      // keinerlei Buffs oder andere Parameter fuer Attachments, dieses
      // Menue ist also leer und unnoetig." Stimmt — der Dialog blendet
      // fuer sie HP, Statuseffekte UND Buffs aus (siehe die drei
      // `isAttachment`-Abfragen weiter unten), es bleibt nichts uebrig.
      // Ausnahmen sind die wenigen Attachments mit einem EIGENEN
      // Schalter; ohne die Liste naehme dieser Riegel ihnen ihre
      // Einstellung mit weg.
      // Der SUBTYPE entscheidet, nicht der Kartentyp: „Divine Gift of
      // Coolness" ist ein Attack mit Subtype Attachment, „Overheal
      // Shock" ein Spell — beide liegen als Anhaengsel in der Support
      // Zone und haben nichts einzustellen. (Die Abschnitte im Dialog
      // pruefen bis heute `cardType === 'Spell'` und liessen die
      // Attack-Variante deshalb durchrutschen.)
      if (pzSubtypeImBrett(c) === 'attachment'
          && !PZ_ATTACHMENT_MIT_WERTEN.has(cards[0]) && !_genDefs.length) return;
      // Alliance: kein Statistik-Dialog, sondern die Verbindungswahl.
      // Eine bestehende Verbindung wird dabei ueberschrieben.
      if (cards[0] === 'Alliance') {
        if (window.playSFX) window.playSFX('ui_click');
        setEditTarget(null);
        setAllianceLink({ si, hi, slot });
        return;
      }
      // Hook-Up Haunting: ebenfalls Verbindungswahl (zwei Helden, je einer pro Seite) statt Statistik-Dialog — dieselbe Hervorhebung/Escape wie bei Alliance.
      if (cards[0] === 'Hook-Up Haunting') {
        if (window.playSFX) window.playSFX('ui_click');
        setEditTarget(null);
        setAllianceLink({ si, hi, slot, soul: true, first: null });
        return;
      }
      klangBeimOeffnen();
      setEditTarget({ si, zt, hi, slot });
      setEditHp(String(c?.hp ? (p._customSupportHp?.[hi]?.[slot] ?? c.hp) : '')); setEditMaxHp(''); setEditAtk('');
      const cs = p._creatureStatuses?.[hi + '-' + slot] || {};
      // Strip `buffs` out of editStatuses cleanly — they're tracked in
      // editBuffs. Spreading `cs` directly (as before) carried the buffs
      // key through, which then survived the save path because saveStats
      // did `merged = { ...editStatuses }` without clearing the legacy
      // key, so unchecking every buff couldn't actually remove them.
      const { buffs: _csBuffs, ...csWithoutBuffs } = cs;
      // Collapse Death Knight's negated+_dkSilenced pairing into the
      // cosmetic `silenced` toggle. Mirrors the hero-side hydration:
      // we don't want both rows lit up for the same effect.
      if (csWithoutBuffs.negated && csWithoutBuffs._dkSilenced) {
        delete csWithoutBuffs.negated;
        delete csWithoutBuffs._dkSilenced;
        csWithoutBuffs.silenced = true;
      }
      // v889: Schalter mit `alwaysOn` brauchen einen Wert, auch wenn im
      // Puzzle noch keiner steht — sonst zeigte das Feld eine Zahl, die
      // beim Speichern nirgends landet.
      for (const st of STATUS_LIST) {
        if (!st.alwaysOn) continue;
        if (!statusScopePasst(st, { si, zt, hi, slot })) continue;
        if (csWithoutBuffs[st.key] == null) {
          csWithoutBuffs[st.key] = st.stacks ? { stacks: st.stackMin || 1 } : true;
        }
      }
      setEditStatuses(csWithoutBuffs);
      setEditBuffs({ ...(cs.buffs || {}) });
      // Biomancy Token: Potion in a support zone — carries a `biomancyLevel`
      // in creatureStatuses. Hydrate the level picker so the dedicated
      // editor branch shows and the generic stat/status inputs are hidden.
      setEditBiomancyLevel(c?.cardType === 'Potion' ? (cs.biomancyLevel || 1) : null);
      // Dream-Landers attach: hydrate the toggle from the saved state.
      setEditAttachedHero(cs.attachedHero || null);
      // Cute Hydra: hydrate Head Counter from the saved state. Null
      // for non-Hydra creatures so the editor section stays hidden.
      setEditHeadCounter(c?.name === 'Cute Hydra' ? (cs.headCounter || 0) : null);
      // Sleeping Beauty: hydrate the linked-hero slot. `_linkedHeroIdx`
      // is a slot index (0/1/2) into the controller's heroes array.
      // Default to null so the picker reads as "no link" until the
      // author commits to a slot.
      setEditLinkedHeroSlot(c?.name === 'Sleeping Beauty'
        ? (typeof cs._linkedHeroIdx === 'number' ? cs._linkedHeroIdx : null)
        : null);
      // Analyzer / Gatherer can start the puzzle with N Change Counters
      // — hydrate from the saved creature-status. Null for other
      // Creatures so the editor section stays hidden.
      setEditChangeCounter(COUNTER_CONSUMER_CREATURES.has(c?.name)
        ? (cs.changeCounter || 0)
        : null);
      // Charm of Balance: hydrate Balance Counters from the saved state.
      // Null for non-Charm targets so the editor section stays hidden.
      setEditBalanceCounter(c?.name === 'Charm of Balance'
        ? (cs.balance || 0)
        : null);
      // Fun-Fun Circus: jede Creature darf Applause Counter tragen.
      // (Als Vorgabe 12.10.: nur solange eine Fun-Fun-Karte auf Hand oder Board liegt — `funFunImPuzzle`; ohne sie bleibt der Abschnitt weg und ein alter Wert wird beim Speichern entfernt.)
      setEditApplause(String(c?.cardType || '').split('/').some(t => t.trim() === 'Creature') && funFunImPuzzle(players, hand, oppHand, getCard) ? (cs.applause || 0) : null);
      // Bunny Bombs: Bomb Counter aus dem gespeicherten Zustand holen.
      setEditDemonCounter(cardUsesDemonCounters(c) ? (cs.demonCounter || 0) : null);
      setEditSkullCounter(c?.name === 'Hot Skull Potato' ? (cs.skullCounter || 0) : null);
      setEditGen(_genDefs.length ? Object.fromEntries(_genDefs.map(d => [d.key, Math.min(d.max, cs[d.key] || 0)])) : null);
      setEditPythiaCounter(c?.name === 'Infallible Oracle Pythia' ? (cs.pythiaCounters || 0) : null);
      setEditPythiaPlan(c?.name === 'Infallible Oracle Pythia' ? (cs.pythiaPlan || null) : null);
      setEditStatueSlot(c?.name === 'Ancient Guardian Statue' ? (cs.statueHandSlot || 0) : null);
      // Puppets (v707): Luck/Preserve auf Creatures und Tokens.
      {
        const isCrOrToken = !!c && (String(c.cardType || '').includes('Creature') || c.cardType === 'Token');
        const ownerHasPuppets = puppetsInPlay([p]);
        setEditLuckCounter(ownerHasPuppets && isCrOrToken ? (cs.luck || 0) : null);
        setEditPreserveCounter(ownerHasPuppets && isCrOrToken ? (cs.preserve || 0) : null);
      }
      setEditBunnyBombCounter(c?.name === 'Bunny Bombs'
        ? (cs.bunnyBombCounter || 0)
        : null);
      // Sparkfly Queen: hydrate the gift checklist from the saved
      // `_sparkflyGiftFlags`. Null for other Creatures so the editor
      // section stays hidden.
      setEditSparkflyGifts(c?.name === 'Sparkfly Queen'
        ? {
            architect: !!cs._sparkflyGiftFlags?.architect,
            attendant: !!cs._sparkflyGiftFlags?.attendant,
            worker:    !!cs._sparkflyGiftFlags?.worker,
          }
        : null);
      // Anti Magic: hydrate the immunity level (1/2/3). Default to 1
      // when no level is saved yet so the picker has a sensible
      // starting point. Null for non-Anti-Magic targets so the editor
      // section stays hidden.
      setEditAntiMagicLevel(c?.name === 'Anti Magic'
        ? Math.max(1, Math.min(3, cs.antiMagicLevel || 1))
        : null);
      // Regeneration: hydrate the level (1/2/3), default 1 (the level an unedited card heals as).
      setEditRegenerationLevel(c?.name === 'Regeneration'
        ? Math.max(1, Math.min(3, cs.regenerationLevel || 1))
        : null);
    }
  }, [players, getCard, hand, oppHand, pzZaehlerDefs]);

  const saveStats = useCallback(() => {
    if (!editTarget) return;
    const { si, zt, hi, slot } = editTarget;
    if (zt === 'hero') updatePlayer(si, (p) => {
      if (p.heroes[hi]) {
        if (editSkin) p.heroes[hi].skin = editSkin; else delete p.heroes[hi].skin;
        p.heroes[hi].hp = parseInt(editHp) || 0;
        p.heroes[hi].maxHp = parseInt(editMaxHp) || 0;
        p.heroes[hi].atk = parseInt(editAtk) || 0;
        if (p.heroes[hi].hp <= 0) {
          p.heroes[hi].statuses = {};
          p.heroes[hi].buffs = undefined;
        } else {
          // Expand Death Knight's `silenced` cosmetic toggle into the
          // underlying primitive: Bound with `source: "Skeleton Death
          // Knight"`. The status badge keys on that source to render
          // the Silenced badge in-game; the engine's natural-expiry
          // pipeline handles the rest unchanged.
          const heroStatusOut = { ...editStatuses };
          if (heroStatusOut.silenced) {
            delete heroStatusOut.silenced;
            heroStatusOut.bound = { source: 'Skeleton Death Knight' };
          }
          p.heroes[hi].statuses = heroStatusOut;
          p.heroes[hi].buffs = Object.keys(editBuffs).length > 0 ? { ...editBuffs } : undefined;
        }
        // Argos: persist Change Counters as `_changeCounters` on the
        // hero — the engine reads this directly via the shared cosmic
        // helpers (getChangeCounters / removeChangeCounters), so the
        // puzzle Argos starts with the authored counter value.
        if (editChangeCounter != null && editChangeCounter > 0) {
          p.heroes[hi]._changeCounters = editChangeCounter;
        } else {
          delete p.heroes[hi]._changeCounters;
        }
        // Waflav: Evolution Counters decide which Ascended forms are
        // reachable, so authoring them is what makes a Waflav puzzle
        // playable at all (4 counters = Deep-Drowned on turn 1).
        if (editEvolutionCounter != null && editEvolutionCounter > 0) {
          p.heroes[hi]._evolutionCounters = editEvolutionCounter;
        } else {
          delete p.heroes[hi]._evolutionCounters;
        }
        // Logan: Invest Counters. Gleiche Speicherform, damit Server
        // und Client sie ohne Sonderfall durchreichen.
        // Hulijing: aufliegende Kreatur — nur auf einem lebenden Helden (ein gefallener trägt keine).
        if (editHeldKreatur != null) {
          if (editHeldKreatur && p.heroes[hi].hp > 0) p.heroes[hi].heldKreatur = { name: editHeldKreatur };
          else delete p.heroes[hi].heldKreatur;
        }
        if (editCeciliaDefeated != null && editCeciliaDefeated) {
          p.heroes[hi]._ceciliaDefeatedOnce = true;
        } else if (editCeciliaDefeated != null) {
          delete p.heroes[hi]._ceciliaDefeatedOnce;
        }
        if (editDiamondLoss != null && editDiamondLoss > 0) {
          p.heroes[hi]._diamondSelfLoss = editDiamondLoss;
        } else if (editDiamondLoss != null) {
          delete p.heroes[hi]._diamondSelfLoss;
        }
        // v1143: ausdruecklich true/false speichern — „nicht gesetzt"
        // bedeutet im Loader „aus den HP ableiten".
        if (editJeGetroffen != null) p.heroes[hi]._jeGetroffen = !!editJeGetroffen;
        // Vena: die Marke traegt den Index der JAEGERIN, also die
        // Gegenseite des markierten Helden. Beim Setzen zuerst jede
        // andere Marke derselben Jaegerin loeschen — sie kann immer nur
        // EIN Kopfgeld ausgeschrieben haben.
        if (editBountyMark != null) {
          const jaeger = si === 0 ? 1 : 0;
          for (const hh of p.heroes) {
            if (hh && hh._bountyBy === jaeger) delete hh._bountyBy;
          }
          if (editBountyMark) p.heroes[hi]._bountyBy = jaeger;
        }
        if (editInvestCounter != null && editInvestCounter > 0) {
          p.heroes[hi]._investCounters = editInvestCounter;
        } else {
          delete p.heroes[hi]._investCounters;
        }
        if (editPreyCounter != null && editPreyCounter > 0) {
          p.heroes[hi]._preyCounters = editPreyCounter;
        } else if (editPreyCounter != null) {
          delete p.heroes[hi]._preyCounters;
        }
        // Puppets (v707): Luck Counter auf dem Helden — der Loader reicht
        // `_luckCounter` durch, Laki liest es direkt vom Heldenobjekt.
        if (editLuckCounter != null && editLuckCounter > 0) p.heroes[hi]._luckCounter = editLuckCounter;
        else delete p.heroes[hi]._luckCounter;
        // Generische Counter (Skript-Deklaration `puzzleCounters`): am Heldenobjekt, 0 = Feld entfernen.
        for (const d of pzZaehlerDefs(p.heroes[hi].name, true)) {
          const v = Math.min(d.max, Math.max(0, (editGen && editGen[d.key]) || 0));
          if (v > 0) p.heroes[hi][d.key] = v; else delete p.heroes[hi][d.key];
        }
      }
      return p;
    });
    else if (zt === 'support') updatePlayer(si, (p) => {
      const cards = p.supportZones[hi]?.[slot] || [];
      const c = cards.length ? getCard(cards[0]) : null;
      const isEquip = c && c.cardType === 'Artifact' && (c.subtype || '').toLowerCase() === 'equipment';
      const isBiomancyToken = c?.cardType === 'Potion' && editBiomancyLevel != null;
      // Biomancy Token: the saved state is ONLY biomancyLevel + the HP
      // derived from the level. Everything else is stripped.
      if (isBiomancyToken) {
        const lv = Math.max(1, Math.min(3, editBiomancyLevel || 1));
        const stats = { 1: 40, 2: 60, 3: 80 }[lv];
        if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
        p._customSupportHp[hi][slot] = stats;
        if (!p._creatureStatuses) p._creatureStatuses = {};
        p._creatureStatuses[hi + '-' + slot] = { biomancyLevel: lv };
        return p;
      }
      if (editHp !== '') {
        if (!p._customSupportHp) p._customSupportHp = [[null,null,null],[null,null,null],[null,null,null]];
        p._customSupportHp[hi][slot] = parseInt(editHp) || 0;
      }
      if (!p._creatureStatuses) p._creatureStatuses = {};
      // Equip Artifacts: strip out every status/buff that isn't AME so
      // stale creature-data doesn't persist across a Creature → Equip swap.
      let merged;
      if (isEquip) {
        merged = {};
        if (editBuffs.anti_magic_enchanted) merged.buffs = { anti_magic_enchanted: true };
        // v888 (Als Befund): Der Ausruestungs-Zweig warf ALLES weg, damit
        // keine alten Creature-Daten nach einem Tausch haengenbleiben.
        // Kartenspezifische Schalter (Summoning Instructions: X) sind aber
        // genau das, was hier bleiben MUSS — sonst laesst sich X zwar
        // einstellen, aber nie speichern. Uebernommen wird nur, was fuer
        // DIESE Karte deklariert ist; alles andere faellt weiter raus.
        for (const st of STATUS_LIST) {
          if (!st.scope || !st.scope.startsWith('equip')) continue;
          if (!statusScopePasst(st, { si, zt, hi, slot })) continue;
          if (editStatuses[st.key] != null) merged[st.key] = editStatuses[st.key];
        }
      } else {
        merged = { ...editStatuses };
        // Defensive: always drop any legacy `buffs` field that might have
        // leaked in from the editStatuses spread. editBuffs is the sole
        // source of truth for buffs, so an empty editBuffs means the
        // saved state must not have any `buffs` key.
        delete merged.buffs;
        // Expand Death Knight's `silenced` cosmetic toggle into the
        // underlying primitives: `negated` (functional negation) +
        // `_dkSilenced` (cosmetic marker StatusBadges keys on for the
        // Silenced badge). Server-side puzzle loader propagates both
        // onto inst.counters at game start.
        if (merged.silenced) {
          delete merged.silenced;
          merged.negated = true;
          merged._dkSilenced = true;
        }
        if (Object.keys(editBuffs).length > 0) merged.buffs = { ...editBuffs };
      }
      // Dream-Landers attach: persist `attachedHero` only if set so the
      // puzzle JSON stays clean for Creatures without an attachment.
      delete merged.attachedHero;
      if (editAttachedHero) merged.attachedHero = editAttachedHero;
      // Cute Hydra: persist `headCounter` only when the editor was open
      // on a Hydra (editHeadCounter !== null) AND the value is positive.
      // 0 / null leave the key absent so the puzzle JSON stays clean
      // for non-Hydra creatures.
      delete merged.headCounter;
      if (editHeadCounter != null && editHeadCounter > 0) {
        merged.headCounter = editHeadCounter;
      }
      // Sleeping Beauty: persist the linked-hero slot when the author
      // committed to one. `_linkedHeroOwner` is implicit (= si, Beauty's
      // controller) and stamped server-side. Slot null = no link.
      delete merged._linkedHeroIdx;
      delete merged._linkedHeroOwner;
      if (c?.name === 'Sleeping Beauty' && editLinkedHeroSlot != null) {
        merged._linkedHeroIdx = editLinkedHeroSlot;
      }
      // Analyzer / Gatherer: persist starting Change Counters. The
      // server's puzzle loader applies this to `inst.counters.changeCounter`
      // (see `cs.changeCounter` branch alongside `cs.headCounter`).
      delete merged.changeCounter;
      if (editChangeCounter != null && editChangeCounter > 0) {
        merged.changeCounter = editChangeCounter;
      }
      // Charm of Balance: persist starting Balance Counters. Server
      // applies as `inst.counters.balance`.
      delete merged.balance;
      if (editBalanceCounter != null && editBalanceCounter > 0) {
        merged.balance = editBalanceCounter;
      }
      // Applause Counter (Fun-Fun Circus): Server legt sie auf `inst.counters.applause`.
      delete merged.applause;
      if (editApplause != null && editApplause > 0) {
        merged.applause = editApplause;
      }
      // Bunny Bombs: Bomb Counter sichern. Server legt sie auf
      // `inst.counters.bunnyBombCounter`.
      delete merged.bunnyBombCounter;
      if (editBunnyBombCounter != null && editBunnyBombCounter > 0) {
        merged.bunnyBombCounter = editBunnyBombCounter;
      }
      // Demon Counter (v601): Server legt sie auf `inst.counters.demonCounter`.
      delete merged.skullCounter;
      if (editSkullCounter != null && editSkullCounter > 0) merged.skullCounter = editSkullCounter;
      // Infallible Oracle Pythia: Zähler und vorgemerktes Ziel (Server: `pythiaCounters` / `pythiaPlan`, aufgelöst nach dem Anlegen aller Karten).
      delete merged.pythiaCounters; delete merged.pythiaPlan;
      if (c?.name === 'Infallible Oracle Pythia') {
        if (editPythiaCounter != null && editPythiaCounter > 0) merged.pythiaCounters = editPythiaCounter;
        if (editPythiaPlan) merged.pythiaPlan = editPythiaPlan;
      }
      // Ancient Guardian Statue: Handplatz der gesuchten Karte (Server: `statueHandSlot` → Verknüpfung + dauerhaft aufgedeckt).
      delete merged.statueHandSlot;
      if (c?.name === 'Ancient Guardian Statue' && editStatueSlot != null && editStatueSlot > 0) merged.statueHandSlot = editStatueSlot;
      delete merged.demonCounter;
      if (editDemonCounter != null && editDemonCounter > 0) {
        merged.demonCounter = editDemonCounter;
      }
      // Puppets (v707): Luck / Preserve Counter → `inst.counters.luck/preserve`.
      delete merged.luck; delete merged.preserve;
      if (editLuckCounter != null && editLuckCounter > 0) merged.luck = editLuckCounter;
      if (editPreserveCounter != null && editPreserveCounter > 0) merged.preserve = editPreserveCounter;
      // Sparkfly Queen: persist the gift checklist. Server reads
      // `_sparkflyGiftFlags` and runs the same `grantInheritedAbility`
      // path Hive's Crown uses, so the buffs / inherited-effect text /
      // Attendant immunity all line up identically with a live game.
      delete merged._sparkflyGiftFlags;
      if (editSparkflyGifts && (editSparkflyGifts.architect || editSparkflyGifts.attendant || editSparkflyGifts.worker)) {
        merged._sparkflyGiftFlags = {
          architect: !!editSparkflyGifts.architect,
          attendant: !!editSparkflyGifts.attendant,
          worker:    !!editSparkflyGifts.worker,
        };
      }
      // Anti Magic: persist the immunity level. Server applies it as
      // `inst.counters.antiMagicLevel` AND stamps the host Hero's
      // `buffs.magic_immune.level` so the badge + target-filter both
      // read the authored level.
      delete merged.antiMagicLevel;
      if (c?.name === 'Anti Magic' && editAntiMagicLevel != null) {
        merged.antiMagicLevel = Math.max(1, Math.min(3, editAntiMagicLevel));
      }
      // Regeneration: persist the level the Spell is treated as (read by its turn-start heal via `counters.regenerationLevel`).
      delete merged.regenerationLevel;
      if (c?.name === 'Regeneration' && editRegenerationLevel != null) {
        merged.regenerationLevel = Math.max(1, Math.min(3, editRegenerationLevel));
      }
      // Generische Counter (Skript-Deklaration `puzzleCounters`) — auch bei Ausrüstungen, deren Zweig oben alles andere verwirft.
      for (const d of pzZaehlerDefs(cards[0], false)) {
        delete merged[d.key];
        const v = Math.min(d.max, Math.max(0, (editGen && editGen[d.key]) || 0));
        if (v > 0) merged[d.key] = v;
      }
      p._creatureStatuses[hi + '-' + slot] = merged;
      return p;
    });
    setEditTarget(null);
  }, [editTarget, editSkin, editHp, editMaxHp, editAtk, editStatuses, editBuffs, editBiomancyLevel, editAttachedHero, editHeadCounter, editLinkedHeroSlot, editChangeCounter, editEvolutionCounter, editInvestCounter, editPreyCounter, editCeciliaDefeated, editHeldKreatur, editDiamondLoss, editJeGetroffen, editBountyMark, editBalanceCounter, editApplause, editBunnyBombCounter, editDemonCounter, editSkullCounter, editPythiaCounter, editPythiaPlan, editStatueSlot, editSparkflyGifts, editAntiMagicLevel, editRegenerationLevel, editGen, pzZaehlerDefs, updatePlayer, getCard, statusScopePasst]);

  const toggleHeroDead = useCallback(() => {
    if (!editTarget || editTarget.zt !== 'hero') return;
    const { si, hi } = editTarget;
    const h = players[si].heroes[hi];
    if (!h) return;
    if (h.hp > 0) {
      // Kill: set HP to 0, clear all statuses and buffs
      setEditHp('0');
      setEditStatuses({});
      setEditBuffs({});
      updatePlayer(si, (p) => { if (p.heroes[hi]) { p.heroes[hi].hp = 0; p.heroes[hi].statuses = {}; p.heroes[hi].buffs = undefined; delete p.heroes[hi].heldKreatur; } return p; });
    } else {
      // Revive: set HP to maxHp
      const full = String(h.maxHp || 0);
      setEditHp(full);
      updatePlayer(si, (p) => { if (p.heroes[hi]) p.heroes[hi].hp = p.heroes[hi].maxHp; return p; });
    }
  }, [editTarget, players, updatePlayer]);

  const handleVerify = useCallback(() => {
    if (!players[0].heroes.some(Boolean) || !players[1].heroes.some(Boolean)) { notify('Both sides need at least one Hero!', 'error'); return; }
    // Hand size pre-check — uses the shared hand-limit registry so Pollution
    // Tokens, Royal Corgi, Big Gwen, and any future cap-modifying card are
    // accounted for automatically. The registry lives in app-shared.jsx
    // and must stay in sync with the engine's counter semantics.
    const maxHand0 = window.computeSupportHandLimit(players[0], areaZones?.[0] || []);
    if (hand.length > maxHand0) {
      notify('Your hand has too many cards! (max ' + (maxHand0 === Infinity ? '∞' : maxHand0) + ' given the current board)', 'error');
      return;
    }
    const maxHand1 = window.computeSupportHandLimit(players[1], areaZones?.[1] || []);
    if (oppHand.length > maxHand1) {
      notify('Opponent hand has too many cards! (max ' + (maxHand1 === Infinity ? '∞' : maxHand1) + ' given the current board)', 'error');
      return;
    }
    // Send puzzle to server — starts a real battle against a CPU opponent
    puzzleIgnoreRef.current = false;
    socket.emit('start_puzzle', { players, areaZones, doomCounters, pyramidPaid, hand, oppHand, handLevels: lvFuerDaten(handLv, hand), oppHandLevels: lvFuerDaten(oppHandLv, oppHand), playerDebuffs: [meDebuffs, oppDebuffs] });
  }, [players, areaZones, doomCounters, pyramidPaid, hand, oppHand, handLv, oppHandLv, meDebuffs, oppDebuffs, notify]);

  const handleExport = useCallback(() => {
    if (!validated) return;
    const data = { players, areaZones, doomCounters, pyramidPaid, hand, oppHand, handLevels: lvFuerDaten(handLv, hand), oppHandLevels: lvFuerDaten(oppHandLv, oppHand), playerDebuffs: [meDebuffs, oppDebuffs], version: 1 };
    socket.emit('export_puzzle', data);
  }, [validated, players, areaZones, hand, oppHand, handLv, oppHandLv, meDebuffs, oppDebuffs]);

  // Listen for encrypted puzzle from server
  useEffect(() => {
    const onExported = ({ data }) => {
      const fileName = (puzzleName.trim() || 'puzzle') + '.json';
      const blob = new Blob([JSON.stringify({ data })], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fileName; a.click();
      URL.revokeObjectURL(url);
      notify('Puzzle exported!', 'success');
    };
    socket.on('puzzle_exported', onExported);
    return () => socket.off('puzzle_exported', onExported);
  }, [puzzleName, notify]);

  useEffect(() => {
    const h = (e) => {
      if (e.key !== 'Escape') return;
      // While the embedded GameBoard puzzle battle is running, let its
      // own Escape handler take precedence — don't tear down the
      // creator from underneath it.
      if (puzzleGameState) return;
      // Pop-ups close one level at a time so a "viewing a deck pile"
      // Escape doesn't boot the whole creator. Order matters: most
      // transient overlay first, navigation away last.
      if (allianceLink)       { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setAllianceLink(null);        return; }
      if (viewPile)           { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setViewPile(null); setPileSuche(''); return; }
      if (debuffMenuOpen)     { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setDebuffMenuOpen(null);      return; }
      if (removePopupPos)     { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setRemovePopupPos(null);      return; }
      if (mobileSelected)     { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setMobileSelected(null);      return; }
      if (editTarget && skinWahl) { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setSkinWahl(false);    return; }
      if (editTarget)         { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setEditTarget(null);          return; }
      if (pyramidEdit)        { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setPyramidEdit(null);         return; }
      if (doomEdit)           { e.preventDefault(); e.stopImmediatePropagation(); if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 }); setDoomEdit(null);            return; }
      // No open overlay — actually leave the creator.
      e.stopImmediatePropagation();
      if (window.playSFX) window.playSFX('ui_cancel', { volume: 1.0 });
      setScreen('menu');
    };
    window.addEventListener('keydown', h, true); return () => window.removeEventListener('keydown', h, true);
  }, [editTarget, skinWahl, doomEdit, pyramidEdit, puzzleGameState, viewPile, debuffMenuOpen, removePopupPos, mobileSelected, allianceLink]);

  useEffect(() => { if (!editTarget) setSkinWahl(false); }, [editTarget]);

  // ── Surprise eligibility: can the host Hero actually cast this
  //    Surprise (a Spell)? Mirrors the main board's canHeroPlayCard
  //    school+level rule, including ability-side gap coverage:
  //      • a matching spell-school stacked to >= the card's level, OR
  //      • Divinity (free) / Wisdom (paid) stacks covering the gap.
  //    Both Divinity AND Wisdom count here because Surprises are
  //    Spells (the board's drop-highlight excludes Wisdom only because
  //    that path also covers Creatures, which Wisdom can't). ──
  const isSurpriseUsable = useCallback((p, hi, cardName) => {
    const hero = p.heroes[hi];
    if (!hero) return false;
    const c = getCard(cardName);
    if (!c) return false;
    // No spell-school requirement → any Hero can use it.
    if (!c.spellSchool1 && !c.spellSchool2) return true;
    const level = (typeof c.level === 'number') ? c.level : 0;
    // Count stacked copies of an ability across the Hero's 3 slots.
    const abZones = p.abilityZones[hi] || [];
    const countAbility = (name) => {
      let n = 0;
      for (const slot of abZones) {
        if (!slot) continue;
        for (const ab of slot) if (ab === name) n++;
      }
      return n;
    };
    // Direct: a matching spell-school stacked to >= the card's level.
    // Zwei Schulen zählen zusammen (wie die Engine, `_spellLevelGap`): Salt Shark Lv3 mit Decay 2 + Summoning 1.
    const schulSumme = (c.spellSchool1 ? countAbility(c.spellSchool1) : 0)
      + (c.spellSchool2 && c.spellSchool2 !== c.spellSchool1 ? countAbility(c.spellSchool2) : 0);
    if ((c.spellSchool1 || c.spellSchool2) && schulSumme >= level) return true;
    // Gap coverage: Divinity (free) + Wisdom (paid) stacks act as
    // wildcard level contributors toward either declared school —
    // matches the engine's combined coverage semantics.
    const cover = countAbility('Divinity') + countAbility('Wisdom');
    if (cover > 0) {
      if ((c.spellSchool1 || c.spellSchool2) && schulSumme + cover >= level) return true;
    }
    return false;
  }, [getCard]);

  // ── Status effect and buff constants ──
  /**
   * Passt dieser Schalter zum gerade bearbeiteten Ziel? (v887)
   * Vorher stand diese Logik nur im Renderfilter — der Abschnitt
   * „Status Effects" selbst war fuer Ausruestung aber KOMPLETT
   * ausgeblendet, also kam ein Schalter mit `scope: 'equip…'` nie zur
   * Anzeige. Jetzt entscheidet dieselbe Funktion beides: welche
   * Schalter gezeigt werden UND ob der Abschnitt ueberhaupt erscheint.
   */
  const statusScopePasst = useCallback((st, ziel) => {
    if (!ziel) return false;
    const p = players[ziel.si];
    const karteInZone = () => {
      if (ziel.zt !== 'support') return null;
      const cc = p?.supportZones?.[ziel.hi]?.[ziel.slot] || [];
      return cc.length ? cc[0] : null;
    };
    if (st.scope === 'hero') return ziel.zt === 'hero';
    if (st.scope === 'oppHero') return ziel.zt === 'hero' && ziel.si === 1;
    if (st.scope === 'jackHero') return ziel.zt === 'hero' && p?.heroes?.[ziel.hi]?.name === 'Jack, the Crooked Killer';
    if (st.scope === 'equipSummoningInstructions') return karteInZone() === 'Summoning Instructions';
    if (st.scope === 'creature') {
      const n = karteInZone();
      const c = n ? getCard(n) : null;
      return !!c && (c.cardType === 'Creature' || c.cardType === 'Creature/Token');
    }
    // v888 (Als Befund): Ein Schalter OHNE Scope ist ein allgemeiner
    // Statuseffekt (Burned, Poisoned, …). Der gehoert an Helden und
    // Creatures — NICHT an eine Ausruestung, ein Attachment oder eine
    // Ability. Vorher hing das an der Sichtbarkeit des ganzen
    // Abschnitts; seit der fuer kartenspezifische Schalter aufgeht,
    // muss die Regel hier stehen, sonst konnte man Summoning
    // Instructions vergiften.
    if (ziel.zt === 'support') {
      const n = karteInZone();
      const c = n ? getCard(n) : null;
      if (!c) return false;
      const sub = pzSubtypeImBrett(c);
      if (c.cardType === 'Ability') return false;
      if (c.cardType === 'Artifact' && sub === 'equipment') return false;
      if (c.cardType === 'Spell' && sub === 'attachment') return false;
    }
    return true;
  }, [players, getCard]);

  const STATUS_LIST = [
    { key: 'frozen', label: '❄️ Frozen', color: '#68c6fd',
      tooltip: 'Frozen: cannot act and has its effects and Abilities negated. Wears off at the end of its owner\'s turn.' },
    { key: 'stunned', label: '⚡ Stunned', color: '#ffe23d',
      tooltip: 'Stunned: cannot act and has its effects and Abilities negated. Wears off at the end of its owner\'s turn.' },
    { key: 'burned', label: '🔥 Burned', color: '#f87420',
      tooltip: 'Burned: takes 60 damage at the start of each of its owner\'s turns. Permanent until cleansed or healed.' },
    { key: 'bleeding', label: '🩸 Bleeding', color: '#e94e53',
      tooltip: 'Bleeding: takes 50 damage after each of its own actions (Attack, Spell, Creature, action-costing Ability or Hero effect, additional Actions), active Hero effects without action cost, and active Creature effects. Permanent until cleansed.' },
    { key: 'poisoned', label: '☠️ Poisoned', color: '#a040ff', stacks: true,
      tooltip: 'Poisoned: takes 30 damage per stack at the start of each of its owner\'s turns. Permanent until cleansed or healed.' },
    { key: 'negated', label: '🚫 Negated', color: '#7f7f7f',
      tooltip: 'Negated: has its effects negated. Heroes also lose their attached Abilities. Wears off at the end of its owner\'s turn.' },
    { key: 'bound', label: '⛓️ Bound', color: '#7e7d9b',
      tooltip: 'Bound: cannot perform Actions. Wears off at the end of its owner\'s turn.' },
    // Skeleton Death Knight's cosmetic skin of Bound (heroes) /
    // Negated (creatures). Saved by transforming the toggle into the
    // underlying primitives — `bound` with `source: 'Skeleton Death
    // Knight'` for heroes, `negated: 1` + `_dkSilenced: 1` for
    // creatures — so the engine's existing expiry / cleanse logic
    // handles it without per-card hacks. Hydrated by detecting those
    // markers on click and lighting up this toggle instead of the
    // underlying primitive.
    { key: 'silenced', label: '🤐 Silenced', color: '#2ca058',
      tooltip: 'Silenced: Heroes cannot perform Actions; Creatures have their effects negated. Skeleton Death Knight\'s effect.' },
    // v879 (Howling in the Night, Als Vorgabe): fuer HELDEN setzbar.
    // Der Status ist funktional die Spell-Sperre; der Editor speichert
    // ihn als gewoehnlichen Heldenstatus, den die Engine beim Laden
    // uebernimmt — kein Sonderweg.
    // v886 (Summoning Instructions): X der ausgeruesteten Karte. Kein
    // Status im Regelsinn, aber derselbe Schalterkasten — der Editor
    // speichert es als Zaehler `levelGapCoverage`, genau den die Engine
    // und das Abzeichen lesen.
    { key: 'summoningInstructionsX', label: '📘 Summoning Instructions X', color: '#4e82cb',
      // v889 (Als Vorgabe): X ist keine Option, sondern eine Eigenschaft
      // der Karte — immer aktiv, Vorgabe 1, abschalten gibt es nicht.
      scope: 'equipSummoningInstructions', stacks: true, stackMin: 1, stackMax: 3, alwaysOn: true,
      tooltip: 'X of Summoning Instructions (1-3): the equipped Hero may summon Creatures up to X levels above its Summoning Magic level (level 3 Creatures at most).' },
    // v1330: Soul Transmigration Ritual. Der Statustyp ist in der Engine
    // unentfernbar (`unremovable`) — der Editor speichert ihn wie jeden
    // anderen Heldenstatus, kein Sonderweg im Loader.
    { key: 'soul_transmitted', label: '🕯️ Soul Transmitted', color: '#ac87de', scope: 'hero',
      tooltip: 'Soul Transmitted: the next time this Hero is defeated, it is deleted with all cards in its Ability and Support Zones, except Creatures. Cannot be removed.' },
    { key: 'frightened', label: '😱 Frightened', color: '#b278ed', scope: 'hero',
      tooltip: 'Frightened: cannot use Spells. Attacks, Creatures, Abilities and Hero effects are unaffected.' },
    { key: 'shielded', label: '🛡️ Shielded', color: '#08d3ef',
      tooltip: 'Shielded: immune to ALL status effects (first-turn protection variant).' },
    { key: 'immune', label: '✨ Immune', color: '#fbe181',
      tooltip: 'Immune: cannot have CC statuses (Frozen / Stunned / Negated / Bound) re-applied. Wears off at the start of its owner\'s next turn.' },
    { key: 'healReversed', label: '💔 Heal Reversed', color: '#ea2f80',
      tooltip: 'Heal Reversed: any healing this target would receive deals damage instead.' },
    { key: 'untargetable', label: '👻 Untargetable', color: '#9ba3ca', scope: 'creature',
      tooltip: 'Untargetable: cannot be chosen as a target by Attacks, Spells, or Creature effects.' },
    // Jack, the Crooked Killer: sein Kill-Schutz (beides gegenseitig ausschliessend; der Server macht daraus den `_targetBlockers`-Eintrag). „Alle" trumpft „nur Creature".
    { key: 'jack_schutz_creature', label: '🐾 Hidden from Creatures', color: '#9ba3ca', scope: 'jackHero', schliesstAus: ['jack_schutz_alle'],
      tooltip: 'Jack\'s protection (after defeating a non-Hero target): cannot be chosen by the opponent\'s Creature effects until the beginning of its controller\'s next turn. Excludes the other Jack protection.' },
    { key: 'jack_schutz_alle', label: '🥷 Hidden from All', color: '#ac87de', scope: 'jackHero', schliesstAus: ['jack_schutz_creature'],
      tooltip: 'Jack\'s protection (after defeating a Hero): cannot be chosen by ANY cards or effects until the beginning of its controller\'s next turn. Excludes the other Jack protection.' },
    // v723: kein echter Status, sondern eine Herkunftsangabe — die
    // Kreatur gehoert urspruenglich der Gegenseite (`originalOwner`),
    // so wie nach einem Dark Gear. Bewusst OHNE Badge, im Spiel ist
    // davon nichts zu sehen; sie dient dem Testen von Karten, die
    // dauerhafte Kontrolle lesen oder brechen (Liberation).
    { key: 'stolen', label: '🔄 Stolen', color: '#ff9b3a', scope: 'creature',
      tooltip: 'Stolen: this Creature is originally owned by the OTHER player (as if taken with Dark Gear). No badge — it only sets the original owner at puzzle start.' },
  ];
  const BUFF_LIST = [
    // 24.10. (Spy in the Enemy's Camp): die Spionage-Marke an einer Kreatur. KEIN Status und kein Buff im Spiel (`counters._spyMask`, Bitmaske der Sitze) — der Editor legt sie mit
    // `true` an, der Server macht daraus das Bit der ANDEREN Seite (die Gegenseite der Kreatur darf ihren aktiven Effekt in ihrem Zug benutzen).
    // Undead Guardian Angel (19.12.2026): „summoned by the effect of Necromancy" — ohne den Schalter ist es eine gewöhnliche Kreatur ohne Bonus-Leben. Der Server macht daraus
    // `counters._summonedByNecromancy` (dieselbe Marke, die Necromancy im Spiel setzt); das Abzeichen „Grants <Held> an extra life" folgt daraus.
    { key: '_summonedByNecromancy', label: '💀 Summoned by Necromancy', color: '#a952ff', scope: 'undeadGuardianAngel', alsStatus: true,
      tooltip: 'Summoned by the effect of Necromancy: this Undead Guardian Angel grants its Hero an extra life (until the Hero would be defeated or the Creature leaves). Off = summoned any other way, no extra life.' },
    { key: '_spyMask', label: '👁️ Spying', color: '#77c8ee', scope: 'creature', alsStatus: true,
      tooltip: "Spying (Spy in the Enemy's Camp): this Creature is a spy — the OTHER player may activate its active effect during their own turn as if they controlled it. Not a status effect — healing can't remove it; it lasts until the Creature leaves the board." },
    // ★ v1364 (Als Wunsch): Butterfly Clouds Schutz fuer Helden. Liegt im
    // Spiel als `statuses.untargetable` — deshalb `alsStatus`: der Knopf
    // schaltet den Status, nicht `buffs`.
    { key: 'untargetable', label: '🦋 Untargetable', color: '#ac87de', scope: 'hero', alsStatus: true,
      tooltip: 'Untargetable: the opponent can\'t choose this Hero with Attacks, Spells or Creature effects while its controller has other Heroes that can be chosen.' },
    // Calm Diatribe: zweite Aktion in der Action Phase; bleibt auch bei totem Helden bis zum Phasenende.
    { key: 'calm', label: '🕊️ Calm', color: '#91e6e6', scope: 'hero',
      tooltip: 'Calm: this Hero may perform a second Action during the first Action Phase (as an additional Action). Fades at the end of that Action Phase if unused, even if the Hero is defeated.' },
    { key: 'cloudy', label: '☁️ Cloudy', color: '#7bbeea',
      tooltip: 'Cloudy: takes half damage from all sources.' },
    // 24.10. (Doomed Pirate): die ATK-Sperre der Kreatur, ohne dass eine Pirate auf dem Brett liegen muss. Der Server legt daraus beim Puzzle-Start `engine.atkSperreAnlegen` an — NACH allen
    // ATK-Buchungen (Fighting, Ausruestung, Polymorph …); Zuwaechse und Auren buchen danach nur noch in den Zwischenspeicher. Ein Debuff, steht aber (wie im Spiel) in der Buff-Spalte.
    { key: 'doomed', label: '☠️ Doomed', color: '#e94e53', scope: 'hero',
      tooltip: 'Doomed (Doomed Pirate): this Hero\'s Attack stat is 0 and cannot be increased in any way. A debuff — it stays for the whole game.' },
    { key: 'freeze_immune', label: '🔥 Freeze Immune', color: '#e37435',
      tooltip: 'Freeze Immune: cannot be Frozen.' },
    { key: 'submerged', label: '🌊 Submerged', color: '#4580f6', scope: 'oppHero',
      tooltip: 'Submerged: unaffected by all cards and effects while other possible targets exist on this side.' },
    { key: 'negative_status_immune', label: '😎 Status Immune', color: '#4ceb70',
      tooltip: 'Negative Status Immune: cannot have any negative status effect applied.' },
    // String of Fine — 0-damage shield until controller's next turn.
    // True damage (Acid Vial, Rockfall, etc.) bypasses this by design.
    { key: 'damage_immune', label: '💠 Damage Immune', color: '#7fdfff',
      tooltip: 'Damage Immune: takes no damage from any sources. (Bypassed by unblockable damage like Acid Vial.)' },
    // Taunt: the opponent must target this Hero/Creature with Attacks,
    // Spells, and Creature effects if possible. Multiple Taunters on a
    // side = opponent picks any. Applies to Heroes AND Creatures.
    { key: 'forcesTargeting', label: '🎯 Taunt', color: '#fe5154',
      tooltip: 'Taunt: the opponent MUST target this with Attacks / Spells / Creature effects when possible. Multiple Taunters → opponent picks one.' },
    // v849: Nur-Creatures-Variante des Taunts (Doomed Town Guard). Der
    // Schutzschirm deckt ausschliesslich die CREATURES der eigenen
    // Seite — die Helden dahinter bleiben waehlbar. Sinnlos ohne den
    // Taunt selbst, deshalb setzt der Puzzle-Loader beide Zaehler,
    // sobald dieser Schalter gesetzt ist (server.js).
    { key: 'forcesTargeting_creaturesOnly', label: '🛡️ Guarding', color: '#ff8566', scope: 'creature',
      tooltip: 'Guarding (Taunt, Creatures only): your opponent cannot choose your OTHER Creatures while this Creature stands — your Heroes stay selectable. Implies Taunt.' },
    // Equip-Artifact-only buff: Anti Magic Enchantment. The scope tag below
    // flips rendering so this buff ONLY shows up when editing an Equipment
    // Artifact, and for that zone type ONLY this buff is offered (all
    // creature/hero statuses + buffs are hidden).
    { key: 'anti_magic_enchanted', label: '🛡️ Anti Magic Enchantment', color: '#f9ac20', scope: 'equip',
      tooltip: 'Anti Magic Enchantment: once per turn, the controlling player may negate a Spell that hits the equipped Hero.' },
  ];

  // ── Column layout for island zone alignment across all rows (matching existing board) ──
  const columnLayout = useMemo(() => [0, 1, 2].map(hi => {
    const counts = [0, 1].map(pi => {
      const ic = (players[pi].islandZoneCount || [0,0,0])[hi] || 0;
      return { left: Math.ceil(ic / 2), right: ic - Math.ceil(ic / 2) };   // 26.10. (Gigalopolis): bei ungerader Inselzahl liegt die Extra-Zone LINKS (1 → links; 3 → 2 links, 1 rechts)
    });
    return { maxLeft: Math.max(counts[0].left, counts[1].left), maxRight: Math.max(counts[0].right, counts[1].right) };
  }), [players]);

  // ── Area-Editor (v1421): nur Areas mit etwas Einstellbarem oeffnen
  //    einen Dialog — aktuell die Doom Clock mit ihren Startzaehlern.
  //    Alle anderen Areas reagieren auf den Linksklick nicht (kein
  //    leerer Dialog, dieselbe Regel wie bei Attachments, v1221).
  const oeffneAreaEditor = (si, slot) => {
    const nm = areaZones[si]?.[slot];
    if (nm !== 'Doom Clock' && nm !== 'Pyramid of Schemers') return;
    if (window.playSFX) window.playSFX('ui_prompt_open', { volume: 0.5 });
    setEditTarget(null);
    if (nm === 'Pyramid of Schemers') { setPyramidEdit({ si, wert: pyramidPaid[si] ?? 0 }); return; }
    setDoomEdit({ si, wert: doomCounters[si] ?? 0 });
  };
  const speicherePyramid = () => {
    if (!pyramidEdit) return;
    const v = Math.max(0, Math.min(9999, pyramidEdit.wert | 0));
    setPyramidPaid(prev => { const n = [...prev]; n[pyramidEdit.si] = v; return n; });
    setValidated(false);
    setPyramidEdit(null);
  };
  const speichereDoom = () => {
    if (!doomEdit) return;
    const v = Math.max(0, Math.min(19, doomEdit.wert | 0));
    setDoomCounters(prev => { const n = [...prev]; n[doomEdit.si] = v; return n; });
    setValidated(false);
    setDoomEdit(null);
  };

  // ── Ability-Stapel: gezogen wird nur die OBERSTE Kopie (Als Vorgabe 27.10.) ──
  // Eine Ability-Zone (und ein Ability-Stapel in einer Support Zone: Xal, Xalibur) ist ein Stapel gleicher Karten; seine Stufe ist die
  // Kopienzahl. `clearZone` nimmt beim Zonenwechsel nur die oberste Kopie mit, und waehrend des Zuges zeigt die Quellzone EINE KOPIE
  // WENIGER (diese Funktion sagt es dem Zeichnen) — die letzte Kopie (Stufe 0) macht die Zone unsichtbar wie jede andere Karte.
  const abilityStapelLaenge = (zt, si, hi, slot) => {
    if (zt === 'ability') return (players[si]?.abilityZones?.[hi]?.[slot] || []).length;
    if (zt === 'support') {
      const z = players[si]?.supportZones?.[hi]?.[slot] || [];
      if (z.length > 0 && z.every(n => getCard(n)?.cardType === 'Ability')) return z.length;
      return istKreaturStapel(z) ? z.length : 0;   // Alice-Stapel gleichnamiger Creatures
    }
    return 0;
  };
  const abilityKopieWeg = (zt, si, hi, slot) => ziehLaeuft && !!dragSource
    && dragSource.zt === zt && dragSource.si === si && dragSource.hi === hi && dragSource.slot === slot
    && abilityStapelLaenge(zt, si, hi, slot) > 1;

  // ── Zone drag/drop/click handlers applied directly on board-zone elements (no wrapper divs) ──
  const zh = (zt, si, hi, slot) => {
    const p = players[si];
    // Determine if this zone has a card (for making it draggable)
    const hasCard = (zt === 'hero' && p.heroes[hi]) || (zt === 'ability' && (p.abilityZones[hi]?.[slot]||[]).length > 0) ||
      (zt === 'support' && (p.supportZones[hi]?.[slot]||[]).length > 0) || (zt === 'surprise' && (p.surpriseZones[hi]||[]).length > 0) ||
      (zt === 'area' && !!areaZones[si][slot]);   // v1051: je Stapelplatz
    // Get the card name for dragging
    const zoneCardName = hasCard ? (
      zt === 'hero' ? p.heroes[hi]?.name :
      zt === 'ability' ? (p.abilityZones[hi]?.[slot]||[])[0] :
      zt === 'support' ? (p.supportZones[hi]?.[slot]||[])[0] :
      zt === 'surprise' ? (p.surpriseZones[hi]||[])[0] :
      zt === 'area' ? areaZones[si][slot] : null
    ) : null;
    // Alliance-Verbindungswahl (v871): waehrend sie laeuft, tragen die
    // LEGALEN Ziele — die Helden des ANDEREN Spielers — eine eigene
    // Klasse. Die Hervorhebung liegt am DOM-Attribut, damit sie ohne
    // Eingriff in die vorhandene Klassenkette auskommt.
    const allianzZiel = !!allianceLink && zt === 'hero' && !!p.heroes[hi]
      && (allianceLink.soul ? !(allianceLink.first && allianceLink.first.si === si) : si !== allianceLink.si);
    const allianzQuelle = !!allianceLink && ((zt === 'support'
      && si === allianceLink.si && hi === allianceLink.hi && slot === allianceLink.slot)
      || (allianceLink.soul && zt === 'hero' && allianceLink.first?.si === si && allianceLink.first?.hi === hi));
    // ★ Die Karte, die gerade aus dieser Zone gezogen wird, ist in der Zone unsichtbar (style.css `[data-pz-gezogen]`) — das Ziehbild
    // (`#pz-drag-ghost`) ist dann die einzige Karte, wie bei der Hand (`ziehLaeuft`: erst im Tick NACH `dragstart`, sonst bricht der
    // Browser den Zug ab). Bei Abbruch/Ablegen setzt `onDragEnd`/`handleDrop` `dragSource` bzw. `ziehLaeuft` zurueck.
    // AUSNAHME Ability (Als Vorgabe 27.10.): gezogen wird nur die OBERSTE Kopie. Die Zone bleibt sichtbar und zeigt eine Stufe weniger
    // (`abilityKopieWeg`, beim Zeichnen der Zone) — nur bei Stufe 0, also der letzten Kopie, verschwindet sie.
    const wirdGezogen = ziehLaeuft && !!dragSource && dragSource.zt === zt && dragSource.si === si && dragSource.hi === hi && dragSource.slot === slot
      && !abilityKopieWeg(zt, si, hi, slot);
    return {
      'data-pz-zone': `${si}-${zt}-${hi}-${slot}`,
      'data-pz-gezogen': wirdGezogen ? 'true' : undefined,
      'data-alliance-target': allianzZiel ? 'true' : undefined,
      'data-alliance-source': allianzQuelle ? 'true' : undefined,
      draggable: !!hasCard && !isTouchDevice,
      onDragStart: (e) => {
        if (hasCard && zoneCardName) {
          // Override the natural HTML5 drag image with a clean card
          // ghost — without this, dragging an Area / hero / support
          // tile picks up a snapshot of the entire battlefield region
          // around the source element (the zone has no cropping bounds
          // for the browser's auto-ghost). The hand-side already routes
          // through `setDragGhost`; mirror it here so every drag source
          // gets the same 60×84 clean ghost.
          setDragGhost(e, zoneCardName);
          // Capture entity metadata for board-to-board moves
          if (zt === 'hero' && p.heroes[hi]) {
            dragEntityData.current = { type: 'hero', data: JSON.parse(JSON.stringify(p.heroes[hi])) };
          } else if (zt === 'support') {
            const key = hi + '-' + slot;
            dragEntityData.current = { type: 'support', data: {
              customHp: p._customSupportHp?.[hi]?.[slot] ?? null,
              statuses: p._creatureStatuses?.[key] ? JSON.parse(JSON.stringify(p._creatureStatuses[key])) : null,
            }};
          } else {
            dragEntityData.current = null;
          }
          onDragStart(e, zoneCardName, null, { zt, si, hi, slot });
        } else {
          // Eine Karte INNERHALB dieser Zone mit eigenen Griffen (Area-Stapel: jede Karte hat ihre eigene `data-pz-zone`) lost
          // `dragstart` aus, der hierher blubbert. Die Huelle selbst traegt dort den LEEREN Platz am Stapelende (`hasCard` falsch, damit
          // Ablegen anhaengt) — ihr `preventDefault` brach den Zug der Karte ab: die Area blieb liegen, das gerade gebaute Ziehbild
          // (`#pz-drag-ghost`) blieb mangels `dragend` als kleinere Kopie davor stehen. Abgewiesen wird nur, was HIER beginnt
          // (ein Bild oder Text in einer leeren Zone), nicht, was eine innere Karte beginnt.
          const innereKarte = e.target !== e.currentTarget && e.target.closest?.('[data-pz-zone]') !== e.currentTarget;
          if (!innereKarte) e.preventDefault();
        }
      },
      onDragEnd,
      // ★ v1452: Ablegen laeuft nicht mehr ueber die Zone selbst, sondern
      // ueber `.pz-board-wrap` (`brettDragOver`/`brettDrop`) — dort wird
      // auch die NAECHSTE passende Zone gefunden, wenn der Zeiger knapp
      // daneben liegt.
      onContextMenu: (e) => {
        if (hasCard) { e.preventDefault(); removeCard(si, zt, hi, slot); }
      },
      onClick: () => {
        // Mobile tap-to-place: if a card is selected, try placing it here
        if (mobileSelected && canDrop(mobileSelected.cardName, zt, si, hi, slot)) {
          const sel = mobileSelected;
          // Remove from source hand
          entferneAusHandquelle(sel.handSource, sel.handIdx);
          // Place in target
          if (zt === 'hero') placeHero(sel.cardName, si, hi);
          else if (zt === 'ability') placeAbility(sel.cardName, si, hi, slot);
          else if (zt === 'support') placeSupport(sel.cardName, si, hi, slot);
          else if (zt === 'surprise') placeSurprise(sel.cardName, si, hi);
          else if (zt === 'area') placeArea(sel.cardName, si);
          else if (zt === 'permanent') placePermanent(sel.cardName, si);
          setMobileSelected(null);
          return;
        }
        // Alliance-Verbindungswahl laeuft (v871): ein Klick auf einen
        // GEGNERISCHEN Helden schliesst sie ab, alles andere bricht ab.
        // Der Klick darf hier NICHT weiter in den Stat-Editor laufen.
        if (allianceLink?.soul) {
          // Hook-Up Haunting: erster Klick = ein Held (beliebige Seite), zweiter = ein Held der ANDEREN Seite; ein Held derselben Seite tauscht die erste Wahl.
          if (zt === 'hero' && p.heroes[hi]) {
            const f = allianceLink.first;
            if (!f || f.si === si) {
              if (window.playSFX) window.playSFX('ui_click');
              setAllianceLink({ ...allianceLink, first: { si, hi } });
              return;
            }
            setzeSoulmates(allianceLink, f, { si, hi });
          } else if (window.playSFX) {
            window.playSFX('ui_cancel', { volume: 1.0 });
          }
          setAllianceLink(null);
          return;
        }
        if (allianceLink) {
          if (zt === 'hero' && si !== allianceLink.si && p.heroes[hi]) {
            setzeAllianz(allianceLink, si, hi);
          } else if (window.playSFX) {
            window.playSFX('ui_cancel', { volume: 1.0 });
          }
          setAllianceLink(null);
          return;
        }
        if (!isTouchDevice) {
          if (zt === 'hero' && p.heroes[hi]) openStatEditor(si, zt, hi, 0);
          else if (zt === 'support' && (p.supportZones[hi]?.[slot]||[]).length) openStatEditor(si, zt, hi, slot);
          else if (zt === 'area' && areaZones[si]?.[slot]) oeffneAreaEditor(si, slot);
        }
      },
      // Touch drag for board cards (mobile)
      onTouchStart: hasCard && zoneCardName ? (e) => touchDragStart(zoneCardName, null, null, { zt, si, hi, slot }, e) : undefined,
      onTouchMove: hasCard ? touchDragMove : undefined,
      onTouchEnd: hasCard && zoneCardName ? (e) => {
        const wasDragging = touchDragRef.current?.dragging;
        touchDragEnd(e);
        if (!wasDragging) {
          e.preventDefault();
          // v838: Doppeltipp = Rechtsklick = Karte entfernen (kommt als
          // synthetisches `contextmenu`, siehe app-shared). Der Editor
          // oeffnet deshalb erst nach DOUBLE_TAP_MS — und gar nicht, wenn
          // bis dahin ein Doppeltipp gezaehlt wurde oder dies schon der
          // zweite Tipp war.
          if (e.nativeEvent && e.nativeEvent._ppDoubleTap) return;
          const seq = window._ppDoubleTapSeq;
          setTimeout(() => {
            if (window._ppDoubleTapSeq !== seq) return;
            if (zt === 'hero' && p.heroes[hi]) openStatEditor(si, zt, hi, 0);
            else if (zt === 'support' && (p.supportZones[hi]?.[slot]||[]).length) openStatEditor(si, zt, hi, slot);
            else if (zt === 'area' && areaZones[si]?.[slot]) oeffneAreaEditor(si, slot);
          }, window.DOUBLE_TAP_MS || 320);
        }
      } : undefined,
    };
  };
  // Das Leuchten waehrend eines Zuges sitzt nicht mehr hier, sondern am
  // DOM (siehe `setDragOverZone`) — die Magnetsuche liefert ohnehin nur
  // Zonen, die die Karte annehmen. Hier bleibt die Antipp-Markierung.
  const hl = (zt, si, hi, slot) => {
    if (mobileSelected && canDrop(mobileSelected.cardName, zt, si, hi, slot)) return { boxShadow: '0 0 10px rgba(102,182,255,.3)', borderColor: 'var(--accent)' };
    return undefined;
  };

  // ── Render one player side ──
  const renderSide = (si, isOpp) => {
    const p = players[si];

    // ══ STAPEL: EINE BAUART, ZWEI SPALTEN (v1237) ══════════════════
    // Vorher stand jeder der fuenf Stapel als eigener, fast gleicher
    // Block im Markup — und zwar an einer BRETTZEILE aufgehaengt
    // (`top: 0` seiner Gruppe). Das ging, solange ein Stapel so hoch
    // war wie eine Zeile; seit die Stapel im Handmass liegen (v1235)
    // ragte jeder 40 px in die Zeile darunter und landete auf dem
    // Stapel, der dort hing (Als Befund 19.9.).
    //
    // Jetzt gibt es EINE Zonenbauart und zwei Spalten daneben. Die
    // Spalte bringt ihren Abstand selbst mit, eine Ueberlappung kann
    // also gar nicht mehr entstehen — auch nicht bei einer weiteren
    // Groessenaenderung.
    const STAPEL = {
      deletedPile: { typ: 'deleted', stil: 'delete',  marke: 'deleted', text: 'Deleted',   verdeckt: false },
      discardPile: { typ: 'discard', stil: 'discard', marke: 'discard', text: 'Discard',   verdeckt: false },
      mainDeck:    { typ: 'deck',    stil: 'deck',    marke: 'deck',    text: 'Deck',      verdeckt: true  },
      potionDeck:  { typ: 'potion',  stil: 'potion',  marke: 'potion',  text: 'Potion',    verdeckt: true  },
      // Nur im Editor: das Spielbrett hat keinen Platz dafuer. Karten
      // wie „Divine Gift of Edge" greifen im Test direkt auf
      // `ps.sideDeck` zu, das der Server aus dieser Liste baut.
      sideDeck:    { typ: 'deck',    stil: 'deck',    marke: 'side',    text: 'Side Deck', verdeckt: true, nurEditor: true },
    };
    // ★ v1238: Wo die schmalen Zusatzspalten rechts der letzten
    // Heldengruppe beginnen — und wie breit sie zusammen werden. Steht
    // „Wowhalla" in der Area, schiebt sich der Coolness Stack davor.
    // Die Stapelspalte muss HINTER allem beginnen, was hier liegt:
    // seit das Side Deck bei den Permanents steht, ist das eine volle
    // Stapelbreite und nicht mehr die 50 px eines Permanent-Platzes.
    const hatWowhalla = (areaZones[si] || []).includes('Wowhalla, the Hall of the Cool');
    const permsVersatz = hatWowhalla
      ? 'calc((50px + 16px) * var(--board-scale))'
      : 'calc(8px * var(--board-scale))';
    // ★ v1253 (Als Befund 19.9.: „der Abstand zwischen Board und Decks
    // ist immer noch viel zu klein"): die Deckspalte beginnt nicht mehr
    // knapp hinter den Permanents, sondern mit sichtbarer Luecke.
    const aussenVersatz = `calc(${permsVersatz} + var(--pile-zone-w) + 60px * var(--board-scale))`;
    // ★★ v1240 (Als Befund 19.9.: „die Perm- und Creation-Zonen des
    // Gegners sind falsch platziert — platziere sie relativ zum Gegner
    // genauso wie die des Spielers").
    //
    // Sie hingen an der Heldenzeile mit `top: 0` und wuchsen von dort
    // nach unten. Beim Spieler ist die Heldenzeile die OBERSTE seiner
    // drei Zeilen, „nach unten" zeigt also ins eigene Feld; beim
    // Gegner laufen die Zeilen gespiegelt, seine Heldenzeile ist die
    // UNTERSTE — dieselbe Angabe zeigte dort aus dem Feld heraus zur
    // Bildmitte. Der Spiegel dreht die Aufhaengung; die Abstaende
    // bleiben dieselben Zahlen.
    const spiegelOben = (wert) => (isOpp ? { bottom: wert } : { top: wert });

    const stapelZone = (key) => {
      const d = STAPEL[key];
      const inhalt = p[key] || [];
      return (
        // ★ v1264 (Al 22.9.): verdeckte Stapel des GEGNERS tragen
        // `pz-stapel-gegner` — dieselbe 180°-Regel wie im Duell
        // (style.css, v1260), damit der Editor zeigt, was der Test zeigt.
        // Bewusst eine eigene Klasse statt `data-opp-deck`: die
        // Datenanker des Duells suchen Fluege per `querySelector`, und
        // der Editor soll dort nie ein Ziel sein.
        <div key={key} className={'board-zone board-zone-' + d.typ + (isOpp && d.verdeckt ? ' pz-stapel-gegner' : '')}
          data-pz-ziel={d.marke + '-' + si}
          style={{ ...zs(d.stil), cursor: inhalt.length ? 'pointer' : undefined }}
          onClick={() => inhalt.length > 0
            && (d.nurEditor ? setViewPile({ si, key }) : oeffneStapel({ si, key }))}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverZone(d.marke + '-' + si); }}
          onDragLeave={() => setDragOverZone(null)}
          onDrop={(e) => handlePileDrop(e, si, key)}
          title={d.nurEditor ? 'Side Deck (editor only — not visible during play)' : undefined}>
          {inhalt.length > 0 ? <>
            {d.verdeckt
              ? <img src={user?.cardback || '/cardback.png'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable={false} />
              : <BoardCard cardName={inhalt[inhalt.length - 1]} />}
            <div className="board-card-label">{inhalt.length}</div>
          </> : <div className="board-zone-empty">{d.text}</div>}
        </div>
      );
    };
    /**
     * Eine Stapelspalte neben dem Feld, mittig zur Faehigkeitenzeile.
     * `column-reverse` auf der Gegnerseite: dort laufen die Zeilen
     * gespiegelt, also auch die Reihenfolge der Stapel.
     */
    const stapelSpalte = (seite, keys) => (
      <div className="pz-pile-column"
        style={{
          position: 'absolute',
          // ★ v1239 (Als Vorgabe 19.9.): BUENDIG mit der Support-Zeile.
          // Die Spalte haengt deshalb an dieser Zeile und wird an ihrer
          // AEUSSEREN Kante ausgerichtet — beim Spieler unten, beim
          // Gegner oben. Der aeusserste Stapel (Deck bzw. Discard)
          // schliesst damit auf derselben Linie ab wie die Support
          // Zones, und die Spalte waechst nach innen ins Feld.
          ...(isOpp ? { top: 0 } : { bottom: 0 }),
          flexDirection: isOpp ? 'column-reverse' : 'column',
          ...(seite === 'links'
            // ★ v1252 (Als Vorgabe 19.9.): deutlich weiter nach links —
            // zwischen Ablagen und Kampffeld soll eine sichtbare Lücke
            // stehen, nicht nur ein Spalt.
            ? { right: '100%', marginRight: 'calc(76px * var(--board-scale))' }
            // ★ Rechts stehen im Heldenzeilen-Bereich schon der
            // Coolness Stack, Crestinas Vorrat und die Permanents samt
            // Side Deck. Die Stapelspalte beginnt HINTER dieser Spalte,
            // damit sie die Permanents nicht ueberdeckt (Als Vorgabe
            // 19.9.) — gerechnet aus derselben Quelle wie deren eigener
            // Versatz, damit beide nicht auseinanderlaufen.
            : { left: '100%', marginLeft: aussenVersatz }),
        }}>
        {keys.map(stapelZone)}
      </div>
    );

    // Hero row — all children are DIRECT elements (no wrapper divs), matching existing board
    const heroRow = (
      <div className="board-row board-hero-row">
        {[0, 1, 2].flatMap(hi => {
          const hero = p.heroes[hi];
          const isDead = hero && hero.hp <= 0;
          const { maxLeft, maxRight } = columnLayout[hi];
          const heroGroup = (
            <div key={hi} className="board-hero-group" style={(hi === 0 || hi === 2) ? { position: 'relative' } : undefined}>

              {maxLeft > 0 && Array.from({ length: maxLeft }).map((_, s) => <div key={'lp'+s} className="board-zone-spacer" />)}
              <div className="board-zone-spacer" />
              <div className={'board-zone board-zone-hero' + (isDead ? ' board-zone-dead' : '')}
                style={{ ...zs('hero'), ...hl('hero', si, hi, 0) }}
                data-hero-zone="1" data-hero-idx={hi} data-hero-owner={isOpp ? 'opp' : 'me'}
                {...zh('hero', si, hi, 0)}>
                {hero ? <>
                  <BoardCard cardName={(hero.heldKreatur?.name && CARDS_BY_NAME[hero.heldKreatur.name]) ? hero.heldKreatur.name : hero.name} hp={hero.hp} maxHp={hero.maxHp} atk={hero.atk} hpPosition="hero" liveCounters={window.ppHeldZaehlerListe ? window.ppHeldZaehlerListe(hero) : undefined} skins={hero.skin ? { [hero.name]: hero.skin } : undefined}
                    {...((hero.heldKreatur?.name && CARDS_BY_NAME[hero.heldKreatur.name] && CARDS_BY_NAME[hero.name]) ? { tooltipDarunter: { ...CARDS_BY_NAME[hero.name], _liveHp: hero.hp, _liveMaxHp: hero.maxHp, _liveAtk: hero.atk }, tooltipDarunterTitel: 'Also treated as a Hero' } : null)} />
                  {hero.heldKreatur?.name && CARDS_BY_NAME[hero.heldKreatur.name] && (
                    <div className="attached-hero-badge" data-pz-held-badge="1"
                      title={`${hero.name} is treated as ${hero.heldKreatur.name} until the end of the turn`}
                      style={{ position: 'absolute', top: 2, left: 2, background: 'rgba(0,0,0,.65)', color: '#f4ae64', fontSize: 10, padding: '1px 4px', borderRadius: 3, pointerEvents: 'none', zIndex: 5 }}>
                      🦊 {(hero.name || '').split(',')[0]}
                    </div>
                  )}
                  {hero.statuses?.frozen && <FrozenOverlay />}
                  {(hero.statuses?.stunned || hero.statuses?.webbed) && <PzStunEffekt />}
                  {hero.statuses?.negated && <NegatedOverlay />}
                  {hero.statuses?.burned && <BurnedOverlay />}
                  {hero.statuses?.bleeding && <BleedingOverlay />}
                  {hero.statuses?.poisoned && <PoisonedOverlay stacks={hero.statuses.poisoned.stacks || 1} />}
                  {hero.statuses?.healReversed && <HealReversedOverlay />}
                  {hero.statuses?.shielded && <ImmuneIcon heroName={hero.name} statusType="shielded" />}
                  {hero.statuses?.immune && !hero.statuses?.shielded && <ImmuneIcon heroName={hero.name} statusType="immune" />}
                  {/* Zähler wie im Spiel: Plaketten (app-fx-96, `PpZaehlerHeld`) in der Reihe unten zwischen Figur und HP/ATK, mit Hover-Text; Abzeichen nur für Zähler ohne Plakette */}
                  <div className="badge-zaehler-unten"
                    onMouseEnter={(e) => { const k = e.currentTarget.parentElement?.querySelector('.board-card'); if (k?._ppTip && window._boardTooltipSetter) window._boardTooltipSetter(k._ppTip); }}
                    onMouseLeave={() => { window._boardTooltipSetter?.(null); }}>
                    <PpZaehlerHeld hero={hero} pi={si} i={hi} />
                  </div>
                  <CounterBadges source={hero} defs={pzOhnePlakette(pzBadgeDefs(PUZZLE_HERO_COUNTER_BADGES, pzZaehlerDefs(hero.name, true)), true)} unten />
                  {/* v1143: ohne Handliste — StatusBadges liefert selbst null */}
                  <StatusBadges statuses={{ ...(hero.statuses || {}), _extraLife: hero._extraLife,
                    // Hook-Up Haunting: dasselbe Abzeichen mit demselben Tooltip wie im Spiel (`app-shared.jsx`, StatusBadges)
                    _soulmate: (() => { const l = soulmateLinks.find(x => x.si === si && x.hi === hi); return l ? { partnerName: l.partner } : undefined; })(),
                    // Undead Guardian Angel: der Held trägt das Gegenstück zum Abzeichen der Kreatur, solange eine per Necromancy beschworene in seiner Spalte steht (Editor-Schalter).
                    _undeadLife: (players[si]?.supportZones?.[hi] || []).some((cz, z) => (cz || [])[0] === 'Undead Guardian Angel' && players[si]?._creatureStatuses?.[hi + '-' + z]?._summonedByNecromancy) || undefined }} isHero={true} />
                  <BuffColumn buffs={hero.buffs} statuses={hero.statuses} />
                  {/* Alliance (v872): Abzeichen am VERBUENDETEN Helden —
                      dieselbe Auskunft wie am Spielbrett, damit im
                      Editor sichtbar ist, dass die Verbindung steht. */}
                  {(() => {
                    const l = allianceLinks.find(x => x.allySi === si && x.allyHi === hi);
                    if (!l) return null;
                    return <div className="status-immune-icon status-alliance-icon"
                      title={`Allied with ${l.userName}`}><PxIcon z="🤝" /></div>;
                  })()}
                </> : <div className="board-zone-empty">Hero</div>}
              </div>
              <div className="board-zone board-zone-surprise"
                style={{ ...zs('surprise'), ...hl('surprise', si, hi, 0) }}
                data-surprise-zone="1" data-surprise-owner={isOpp ? 'opp' : 'me'}
                {...zh('surprise', si, hi, 0)}>
                {(p.surpriseZones[hi]||[]).length > 0 ? (() => {
                  const sName = p.surpriseZones[hi][0];
                  const usable = isSurpriseUsable(p, hi, sName);
                  // Both sides render face-up in the editor — the author
                  // is placing them, so hiding the opponent's Surprises
                  // serves no purpose. Parity with puzzle-mode play,
                  // where opp Surprises are also face-up by design.
                  // The dim style (ability-school requirements unmet)
                  // applies uniformly to both sides since the identity
                  // is now visible either way.
                  return <BoardCard cardName={sName}
                    style={!usable ? { opacity: 0.45, filter: 'grayscale(0.7)' } : undefined} />;
                })() : <div className="board-zone-empty">Surp</div>}
              </div>
              {maxRight > 0 && Array.from({ length: maxRight }).map((_, s) => <div key={'rp'+s} className="board-zone-spacer" />)}
              {/* Coolness Stack — its OWN column, positioned to the right */}
              {/* of the rightmost Surprise Zone but to the left of the */}
              {/* Permanents column. Visible whenever Wowhalla is in this */}
              {/* player's Area (even if the stack is empty, so the user */}
              {/* can drag the first card onto it). Extracted from the */}
              {/* Permanents column so it doesn't push the permanents down. */}
              {hi === 2 && (areaZones[si] || []).includes('Wowhalla, the Hall of the Cool') && (
                <div style={{ position: 'absolute', left: '100%', ...spiegelOben(0), marginLeft: 'calc(8px * var(--board-scale))' }}>
                  <div className="board-zone" style={{ width: 'calc(50px * var(--board-scale))', height: 'calc(70px * var(--board-scale))', borderColor: 'rgba(119,200,238,.6)', background: 'rgba(119,200,238,.08)', cursor: (p.coolnessStack || []).length > 0 ? 'pointer' : undefined, position: 'relative' }} data-pz-ziel={'coolness-' + si} data-pz-glow="blau"
                    onClick={() => (p.coolnessStack || []).length > 0 && oeffneStapel({ si, key: 'coolnessStack' })}
                    onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverZone('coolness-' + si); }}
                    onDragLeave={() => setDragOverZone(null)}
                    onDrop={(e) => handlePileDrop(e, si, 'coolnessStack')}>
                    {(p.coolnessStack || []).length > 0 ? <>
                      <BoardCard cardName={p.coolnessStack[p.coolnessStack.length - 1]} />
                      <div className="board-card-label">{p.coolnessStack.length}</div>
                    </> : <div className="board-zone-empty" style={{ color: 'rgba(119,200,238,.8)', fontSize: 'calc(8px * var(--board-scale))' }}>Coolness</div>}
                  </div>
                </div>
              )}
              {/* ── Crestinas Vorrat ──────────────────────────────── */}
              {/* Anders als der Coolness Stack haengt er an KEINER Area,  */}
              {/* sondern an „True Fairy Crestina" auf der Heldenreihe.    */}
              {/* Der Kasten wird trotzdem immer angeboten, sobald ein     */}
              {/* Held steht: ein Puzzle darf einen Vorrat auch OHNE       */}
              {/* Crestina aufsetzen, um genau den Fall zu testen, in dem  */}
              {/* sie das Feld verlassen hat (Als Ruling 4).               */}
              {hi === 2 && (
                <div style={{ position: 'absolute', left: '100%', ...spiegelOben('calc(78px * var(--board-scale))'), marginLeft: 'calc(8px * var(--board-scale))' }}>
                  <div className="board-zone" style={{ width: 'calc(50px * var(--board-scale))', height: 'calc(70px * var(--board-scale))', borderColor: 'rgba(251,200,106,.6)', background: 'rgba(251,200,106,.08)', cursor: (p.creationZone || []).length > 0 ? 'pointer' : undefined, position: 'relative' }} data-pz-ziel={'creation-' + si} data-pz-glow="gold"
                    onClick={() => (p.creationZone || []).length > 0 && oeffneStapel({ si, key: 'creationZone' })}
                    // ★ v1427: Rechtsklick entfernt die oberste Karte — wie
                    // in der Vorrats-Reihe der Handleiste. Fuer alle weiteren
                    // Karten oeffnet der Linksklick die Stapelansicht.
                    onContextMenu={(e) => {
                      e.preventDefault();
                      const n = (p.creationZone || []).length;
                      if (n > 0) removePileCard(si, 'creationZone', n - 1);
                    }}
                    onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverZone('creation-' + si); }}
                    onDragLeave={() => setDragOverZone(null)}
                    onDrop={(e) => handlePileDrop(e, si, 'creationZone')}>
                    {(p.creationZone || []).length > 0 ? <>
                      <BoardCard cardName={p.creationZone[p.creationZone.length - 1]} />
                      <div className="board-card-label">{p.creationZone.length}</div>
                    </> : <div className="board-zone-empty" style={{ color: 'rgba(251,200,106,.85)', fontSize: 'calc(8px * var(--board-scale))' }}>Creation</div>}
                  </div>
                </div>
              )}
              {/* Permanents — inside last hero group, positioned to the */}
              {/* right of the Coolness Stack column (or the surprise zone */}
              {/* if no Stack is present). */}
              {/* ★ v1239: Das Side Deck steht in DIESER Spalte (gleicher
                  Versatz), haengt aber an der Support-Zeile — nur so
                  liegt es mit dem Main Deck auf einer Linie. Die
                  Permanents selbst bleiben an der Heldenzeile und
                  wachsen von dort nach innen. */}
              {hi === 2 && (
                <div style={{ position: 'absolute', left: '100%', ...spiegelOben(0), marginLeft: permsVersatz, display: 'flex', flexDirection: isOpp ? 'column-reverse' : 'column', gap: 'calc(3px * var(--board-scale))' }}>
                  {p.permanents.map((pm, i) => (
                    // ★ v1206: eigenes Attribut statt `data-pz-zone` — Letzteres
                    // wird vom Drag/Drop-Finder ausgewertet und wuerde hier
                    // einen Ablegeplatz vortaeuschen, den es nicht gibt.
                    <div key={pm.id} title={pm.name} data-pz-perm={si + '-' + i}
                      onContextMenu={(e) => { e.preventDefault(); if (window.playSFX) window.playSFX('discard', { dedupe: 60 }); removeCard(si, 'permanent', 0, i); }}>
                      <div className="board-zone" style={{ width: 'calc(50px * var(--board-scale))', height: 'calc(70px * var(--board-scale))', borderColor: 'rgba(250,213,74,.5)', background: 'rgba(250,213,74,.08)', cursor: 'pointer' }}>
                        <BoardCard cardName={pm.name} />
                      </div>
                    </div>
                  ))}
                  <div className="board-zone" style={{ width: 'calc(50px * var(--board-scale))', height: 'calc(70px * var(--board-scale))', borderStyle: 'dashed', borderColor: 'rgba(250,213,74,.3)' }}
                    onDragOver={(e) => { e.preventDefault(); if (dragCardName) setDragOverZone('perm-' + si); }}
                    onDragLeave={() => setDragOverZone(null)}
                    onDrop={(e) => { e.preventDefault(); setDragOverZone(null); if (dragCardName != null) { if (dragSource) clearZone(dragSource.zt, dragSource.si, dragSource.hi, dragSource.slot); placePermanent(dragCardName, si); entferneAusHandquelle(dragHandSource, dragHandIdx); setDragCardName(null); setDragHandIdx(null); setDragSource(null); setDragHandSource(null); dragEntityData.current = null; } }}>
                    <div className="board-zone-empty" style={{ fontSize: 'calc(8px * var(--board-scale))' }}>Perm</div>
                  </div>
                </div>
              )}
            </div>
          );
          if (hi < 2) return [heroGroup, <div key={'sp' + hi} className="board-area-spacer" />];
          return [heroGroup];
        })}
      </div>
    );

    // Ability row — spacers match island column widths + pile zones inside groups
    const abilityRow = (
      <div className="board-row">
        {[0, 1, 2].flatMap(hi => {
          const { maxLeft, maxRight } = columnLayout[hi];
          const group = (
            <div key={hi} className="board-hero-group" style={(hi === 0 || hi === 2) ? { position: 'relative' } : undefined}>
              {maxLeft > 0 && Array.from({ length: maxLeft }).map((_, s) => <div key={'lp'+s} className="board-zone-spacer" />)}
              {[0, 1, 2].map(slot => (
                <div key={slot} className="board-zone board-zone-ability"
                  style={{ ...zs('ability'), ...hl('ability', si, hi, slot) }}
                  data-ability-zone="1" data-ability-owner={isOpp ? 'opp' : 'me'}
                  {...zh('ability', si, hi, slot)}>
                  {(() => {
                    // Beim Ziehen einer Kopie zeigt die Zone eine weniger (Stufe − 1); die letzte Kopie blendet `data-pz-gezogen` aus.
                    const kopien = (p.abilityZones[hi]?.[slot] || []).length - (abilityKopieWeg('ability', si, hi, slot) ? 1 : 0);
                    if (kopien <= 0) return <div className="board-zone-empty">Ability</div>;
                    // Wie im Spiel (`AbilityStack`, app-board.jsx): versetzter Stapel, die Stufenzahl mittig unten über dem Stapel (Al 7.12.2026: das Karten-Label
                    // `label` stand rechts unten auf der Karte statt mittig).
                    const sichtbar = p.abilityZones[hi][slot].slice(0, kopien);
                    return (
                      <div className="board-ability-stack">
                        {sichtbar.map((cn, ci) => (
                          <div key={ci} className="board-ability-stack-card" style={{ top: ci * 5 }}>
                            <BoardCard cardName={cn} abilityLevel={Math.min(3, kopien)} />
                          </div>
                        ))}
                        {kopien > 1 && <div className="board-card-label">{kopien}</div>}
                      </div>
                    );
                  })()}
                </div>
              ))}
              {maxRight > 0 && Array.from({ length: maxRight }).map((_, s) => <div key={'rp'+s} className="board-zone-spacer" />)}
            </div>
          );
          if (hi < 2) return [group, <div key={'sp' + hi} className="board-area-spacer" />];
          return [group];
        })}
      </div>
    );

    // Support row — island zones split left/right around base zones + pile zones inside groups
    const supportRow = (
      <div className="board-row">
        {[0, 1, 2].flatMap(hi => {
          const allSlots = p.supportZones[hi] || [[], [], []];
          const islandCount = (p.islandZoneCount || [0,0,0])[hi] || 0;
          const baseCount = allSlots.length - islandCount;
          const myLeft = Math.ceil(islandCount / 2);   // 26.10. (Gigalopolis): Extra-Zone bei ungerader Zahl links
          const myRight = islandCount - myLeft;
          const { maxLeft, maxRight } = columnLayout[hi];

          const renderOrder = [];
          for (let s = 0; s < maxLeft - myLeft; s++) renderOrder.push({ type: 'spacer' });
          for (let li = 0; li < myLeft; li++) renderOrder.push({ type: 'zone', slot: baseCount + li, isIsland: true });
          for (let bz = 0; bz < baseCount; bz++) renderOrder.push({ type: 'zone', slot: bz, isIsland: false });
          for (let ri = 0; ri < myRight; ri++) renderOrder.push({ type: 'zone', slot: baseCount + myLeft + ri, isIsland: true });
          for (let s = 0; s < maxRight - myRight; s++) renderOrder.push({ type: 'spacer' });

          const group = (
            <div key={hi} className="board-hero-group" style={(hi === 0 || hi === 2) ? { position: 'relative' } : undefined}>
              {renderOrder.map((item, idx) => {
                if (item.type === 'spacer') return <div key={'sp'+idx} className="board-zone-spacer" />;
                const slot = item.slot;
                const cards = allSlots[slot] || [];
                const c = cards.length > 0 ? getCard(cards[0]) : null;
                return (
                  <div key={slot} className={'board-zone board-zone-support' + (item.isIsland ? ' board-zone-island' : '') + ((cards.length >= 2 && cards.every(n => { const ec = getCard(n); return !!ec && ec.cardType === 'Artifact' && (ec.subtype || '').toLowerCase() === 'equipment'; })) ? ' board-zone-equipstack' : '')}
                    style={{ ...zs('support'), ...hl('support', si, hi, slot) }}
                    data-support-zone="1" data-support-owner={isOpp ? 'opp' : 'me'}
                    {...zh('support', si, hi, slot)}>
                    {cards.length > 0 ? (() => {
                      // v772: Ability-Stapel in einer Support Zone (Xal,
                      // Xalibur) wie in einer Ability-Zone zeichnen —
                      // versetzt und mit Stufenzahl.
                      if (c?.cardType === 'Ability') {
                        // Beim Ziehen einer Kopie fehlt die oberste im Stapel (Stufe − 1).
                        const sichtbar = abilityKopieWeg('support', si, hi, slot) ? cards.slice(0, -1) : cards;
                        return (
                          <div className="board-ability-stack">
                            {sichtbar.map((cn, ci) => (
                              <div key={ci} className="board-ability-stack-card" style={{ top: ci * 5 }}>
                                <BoardCard cardName={cn} abilityLevel={Math.min(3, sichtbar.length)} />
                              </div>
                            ))}
                            {sichtbar.length > 1 && <div className="board-card-label">{sichtbar.length}</div>}
                          </div>
                        );
                      }
                      // ★ Darion: mehrere Ausruestungen in einem Platz — gestapelt wie im Spiel (`EquipStack`, ohne Obergrenze).
                      if (cards.length >= 2 && cards.every(n => { const ec = getCard(n); return !!ec && ec.cardType === 'Artifact' && (ec.subtype || '').toLowerCase() === 'equipment'; })) {
                        return <EquipStack cards={cards} />;
                      }
                      const cs = p._creatureStatuses?.[hi + '-' + slot] || {};
                      // Biomancy Tokens render their HP bar from the stored
                      // level (40/60/80) even though the underlying Potion
                      // has no HP in its card data.
                      const isBiomancyToken = c?.cardType === 'Potion' && cs.biomancyLevel;
                      const bioStats = isBiomancyToken ? { 1: 40, 2: 60, 3: 80 }[cs.biomancyLevel] : null;
                      const showHp = !!(c?.hp || isBiomancyToken);
                      const hpVal = isBiomancyToken
                        ? (p._customSupportHp?.[hi]?.[slot] ?? bioStats)
                        : (c?.hp ? (p._customSupportHp?.[hi]?.[slot] ?? c.hp) : undefined);
                      const maxHpVal = isBiomancyToken ? bioStats : c?.hp;
                      // Override the hover tooltip for Biomancy Tokens so
                      // it shows the level-scaled effect text instead of
                      // the source Potion's original text.
                      const tooltipOverride = isBiomancyToken ? {
                        ...(c || {}),
                        name: 'Biomancy Token',
                        cardType: 'Creature/Token',
                        hp: bioStats,
                        effect: `You may once per turn deal ${bioStats} damage to any target on the board.`,
                      } : undefined;
                      return <>
                        <BoardCard cardName={cards[0]} alsAnhaengsel={pzAlsAnhaengsel(cards[0])} hp={showHp ? hpVal : undefined} maxHp={maxHpVal} hpPosition={showHp ? 'bottom' : undefined} tooltipCardOverride={tooltipOverride} />
                        {/* Alice-Stapel gleichnamiger Creatures: Kopienzahl wie im Spiel (beim Ziehen eine weniger). */}
                        {istKreaturStapel(cards) && (() => { const n = abilityKopieWeg('support', si, hi, slot) ? cards.length - 1 : cards.length; return n > 1 ? <div className="board-card-label">{n}</div> : null; })()}
                        {isBiomancyToken && (
                          <div style={{ position: 'absolute', top: 2, left: 2, background: 'rgba(47,78,29,.9)', color: '#b3f9b8', fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 3, border: '1px solid rgba(75,205,124,.6)', pointerEvents: 'none' }}>Lv{cs.biomancyLevel}</div>
                        )}
                        {cs.frozen && <FrozenOverlay />}
                        {cs.stunned && <PzStunEffekt />}
                        {cs.burned && <BurnedOverlay />}
                        {cs.bleeding && <BleedingOverlay />}
                        {cs.negated && <NegatedOverlay />}
                        {cs.poisoned && <PoisonedOverlay stacks={cs.poisoned.stacks || 1} />}
                        <StatusBadges statuses={cs} isHero={false} cardName={cards[0]} wirtName={p.heroes?.[hi]?.name} />
                        {/* v889 (Als Vorgabe): X von Summoning Instructions
                            schon IM EDITOR als Abzeichen zeigen. Gerendert
                            wird dieselbe Buff-Spalte wie im Spiel — der
                            Editor speichert X als Zaehler, nicht als Buff,
                            deshalb wird der Eintrag hier abgeleitet. */}
                        {(() => {
                          const x = cs.summoningInstructionsX?.stacks;
                          const zusatz = (cards[0] === 'Summoning Instructions')
                            ? { summoningInstructionsX: { level: x || 1 } } : null;
                          const alle = zusatz ? { ...(cs.buffs || {}), ...zusatz } : cs.buffs;
                          return <BuffColumn buffs={alle} statuses={cs} />;
                        })()}
                        {/* Zähler wie im Spiel: Plaketten (app-fx-96, `PpZaehlerKreatur`) in einer Reihe unten auf der Karte, mit Hover-Text; Abzeichen nur für Zähler ohne Plakette */}
                        <PpZaehlerKreatur cc={cs} cKey={`pz-${si}-${hi}-${slot}`} name={cards[cards.length - 1]} />
                        <CounterBadges source={cs} defs={pzOhnePlakette(pzBadgeDefs(PUZZLE_COUNTER_BADGES, pzZaehlerDefs(cards[0], false)), false)} />
                      </>;
                    })() : <div className="board-zone-empty">{item.isIsland ? 'Island' : 'Support'}</div>}
                  </div>
                );
              })}
              {/* ── Die Stapelspalten (v1237, buendig ab v1239) ─────────
                  Sie haengen an der SUPPORT-ZEILE, also der aeusseren
                  Zeile der Feldhaelfte, und richten sich an deren
                  aeusserer Kante aus: der aeusserste Stapel schliesst
                  damit auf derselben Linie ab wie die Support Zones
                  (Als Vorgabe 19.9.). Links die Ablagen, rechts die
                  Decks; das Side Deck steht bei den Permanents und wird
                  dort auf dieselbe Linie gesetzt. */}
              {hi === 0 && stapelSpalte('links', ['deletedPile', 'discardPile'])}
              {hi === 2 && stapelSpalte('rechts', ['potionDeck', 'mainDeck'])}
              {/* Side Deck: eigene Aufhaengung, damit es mit dem Main
                  Deck auf einer Linie liegt — in der Spalte der
                  Permanents (deren Versatz), aber an der Support-Zeile
                  ausgerichtet statt an der Heldenzeile. */}
              {hi === 2 && (
                <div style={{
                  position: 'absolute', left: '100%', marginLeft: permsVersatz,
                  ...(isOpp ? { top: 0 } : { bottom: 0 }),
                }}>
                  {stapelZone('sideDeck')}
                </div>
              )}
            </div>
          );
          if (hi < 2) return [group, <div key={'sp' + hi} className="board-area-spacer" />];
          return [group];
        })}
      </div>
    );

    return (
      <div className="board-player-side">
        {isOpp
          ? <>{supportRow}{abilityRow}{heroRow}</>
          : <>{heroRow}{abilityRow}{supportRow}</>}
      </div>
    );
  };

  // ── Puzzle Battle Active: render GameBoard instead of creator UI ──
  if (puzzleGameState) {
    return (
      <GameBoard
        gameState={puzzleGameState}
        lobby={{ id: puzzleGameState.roomId }}
        onLeave={onPuzzleLeave}
        decks={[]}
        sampleDecks={[]}
        selectedDeck={null}
        setSelectedDeck={() => {}}
      />
    );
  }

  return (
    <div className="screen-full" style={{ background: 'linear-gradient(180deg, #08060c 0%, #12101f 40%, #08060c 100%)' }}>
      <div className="top-bar">
        {/* v1260 (Al 20.9.): die ganze Kopfzeile skaliert mit dem Back-Knopf —
            Titel 26, Eingaben 14, Schalter 13, Aktionsknoepfe im Basismass. */}
        <button className="btn" onClick={() => setScreen('menu')}>← BACK</button>
        <h2 className="orbit-font" style={{ fontSize: 26, fontWeight: 800, color: 'var(--player-color)' }}>PUZZLE CREATOR</h2>
        <input className="input" value={puzzleName} onChange={(e) => { setPuzzleName(e.target.value); setValidated(false); }}
          placeholder="Puzzle name..." style={{ width: 240, padding: '9px 14px', fontSize: 14, borderColor: 'color-mix(in srgb, var(--player-color) 45%, transparent)', color: 'var(--player-color)' }} />
        {/* Der Doom-Clock-Startzaehler wird NUR per Klick auf die Karte
            selbst eingestellt (Area-Editor, `oeffneAreaEditor`) — die
            fruehere Eingabe hier in der Kopfzeile war doppelt. */}
        <div style={{ flex: 1 }} />
        {/* ★ v1202: Ansichtsschalter fuer die Area-Hintergruende. Steht
            bewusst VOR den Aktionsknoepfen und ist immer sichtbar —
            ein Haekchen, das mit der ersten gelegten Area erscheint und
            mit der letzten wieder verschwindet, waere im Aufbau nicht
            auffindbar. Aendert NICHTS am Puzzle, nur an der Ansicht. */}
        <label title="Show each Area's background on the creator board, exactly as it looks in battle."
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0, fontSize: 13, letterSpacing: 1, cursor: 'pointer', userSelect: 'none', color: showAreaBgs ? 'var(--player-color)' : 'var(--text2)' }}>
          <input type="checkbox" checked={showAreaBgs}
            onChange={(e) => setShowAreaBgs(e.target.checked)}
            style={{ accentColor: 'var(--player-color)', cursor: 'pointer', flexShrink: 0 }} />
          🖼️ BACKGROUNDS
        </label>
        <button className="btn btn-danger" onClick={handleReset} style={{ padding: '10px 20px', display: 'inline-flex', alignItems: 'center' }}>↺ RESET</button>
        <button className="btn" onClick={handleVerify} style={{ padding: '10px 20px', display: 'inline-flex', alignItems: 'center', borderColor: 'var(--success)', color: 'var(--success)' }}>⚔️ TEST PUZZLE</button>
        <button className="btn" onClick={handleExport} disabled={!validated}
          style={{ padding: '10px 20px', display: 'inline-flex', alignItems: 'center', borderColor: validated ? '#ff8b1a' : 'var(--bg4)', color: validated ? '#ff8b1a' : 'var(--text2)', opacity: validated ? 1 : 0.4 }}>↓ EXPORT</button>
        {validated && <span className="badge" style={{ background: 'rgba(76,235,112,.12)', color: 'var(--success)', fontSize: 12, padding: '4px 10px' }}>VALIDATED</span>}
        <VolumeControl />
      </div>

      <div className="pz-layout">
        {/* ── Card Search Panel ── */}
        <div className="pz-search-panel">
          {/* ── Filter sidebar (mirrors the deck builder's filter set) ── */}
          {!puzzleFiltersCollapsed && (
          <div className="pz-filter-sidebar">
            <div className="orbit-font" style={{ fontSize: 10, color: 'var(--text2)', fontWeight: 700, letterSpacing: 1 }}>
              FILTERS
            </div>
            <input className="db-filter-input" placeholder="Search name..."
              value={puzzleFilters.name}
              onChange={e => setPuzzleFilters(p => ({ ...p, name: e.target.value }))} />
            <input className="db-filter-input" placeholder="Search effect text..."
              value={puzzleFilters.effect}
              onChange={e => setPuzzleFilters(p => ({ ...p, effect: e.target.value }))} />
            <PPSelect className="db-filter-select"
              value={puzzleFilters.cardType}
              onChange={e => setPuzzleFilters(p => ({ ...p, cardType: e.target.value }))}>
              <option value="">All Types</option>
              {(window.CARD_TYPES || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.subtype}
              onChange={e => setPuzzleFilters(p => ({ ...p, subtype: e.target.value }))}>
              <option value="">All Subtypes</option>
              {(window.SUBTYPES || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            {/* ★ v1166: Doppelschulen — nur Attacks/Spells/Creatures mit zwei Spell Schools */}
            <PPSelect className="db-filter-select"
              value={puzzleFilters.doubles}
              disabled={!doppelMoeglich}
              title={doppelMoeglich
                ? 'Show only Attacks, Spells and Creatures with two Spell Schools'
                : 'No Attacks, Spells or Creatures in the current selection'}
              style={{ opacity: doppelMoeglich ? 1 : .45 }}
              onChange={e => setPuzzleFilters(p => ({ ...p, doubles: e.target.value }))}>
              <option value="">Spell Schools: Show all</option>
              <option value="double">Spell Schools: Double only</option>
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.archetype}
              onChange={e => setPuzzleFilters(p => ({ ...p, archetype: e.target.value }))}>
              <option value="">All Archetypes</option>
              {(window.ARCHETYPES || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.ss1}
              onChange={e => setPuzzleFilters(p => ({ ...p, ss1: e.target.value }))}>
              <option value="">Spell School 1</option>
              {(window.SPELL_SCHOOLS || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.ss2}
              onChange={e => setPuzzleFilters(p => ({ ...p, ss2: e.target.value }))}>
              <option value="">Spell School 2</option>
              {(window.SPELL_SCHOOLS || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.sa1}
              onChange={e => setPuzzleFilters(p => ({ ...p, sa1: e.target.value }))}>
              <option value="">Starting Ability 1</option>
              {(window.STARTING_ABILITIES || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <PPSelect className="db-filter-select"
              value={puzzleFilters.sa2}
              onChange={e => setPuzzleFilters(p => ({ ...p, sa2: e.target.value }))}>
              <option value="">Starting Ability 2</option>
              {(window.STARTING_ABILITIES || []).map(t => <option key={t} value={t}>{window.ppT(t)}</option>)}
            </PPSelect>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
              <input className="db-filter-input" type="number" placeholder="Level"
                value={puzzleFilters.level}
                onChange={e => setPuzzleFilters(p => ({ ...p, level: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="Cost"
                value={puzzleFilters.cost}
                onChange={e => setPuzzleFilters(p => ({ ...p, cost: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="HP"
                value={puzzleFilters.hp}
                onChange={e => setPuzzleFilters(p => ({ ...p, hp: e.target.value }))} />
              <input className="db-filter-input" type="number" placeholder="ATK"
                value={puzzleFilters.atk}
                onChange={e => setPuzzleFilters(p => ({ ...p, atk: e.target.value }))} />
            </div>
            {(() => {
              const anyActive = Object.values(puzzleFilters).some(v => v !== '');
              return (
                <button className="btn"
                  style={{ width: '100%', padding: 4, fontSize: 10, marginTop: 4 }}
                  disabled={!anyActive}
                  onClick={() => setPuzzleFilters({
                    name: '', effect: '', cardType: '', subtype: '', doubles: '', archetype: '',
                    sa1: '', sa2: '', ss1: '', ss2: '',
                    level: '', cost: '', hp: '', atk: '',
                  })}>
                  CLEAR FILTERS
                </button>
              );
            })()}
          </div>
          )}
          {/* ── Gallery column (scrollable card grid; name search lives in
                the sidebar's Name filter input). ── */}
          {/* v1299: Kleinansicht — leichte Foil-Schicht (FoilKleinContext, app-shared). */}
          <FoilKleinContext.Provider value={true}><div className="pz-gallery-column">
          {/* Collapse toggle — hides the filter sidebar so the grid widens
              from 3 to 5 cards per row (see pz-search-results inline grid). */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button className="btn" style={{ padding: '3px 10px', fontSize: 9 }}
              onClick={() => setPuzzleFiltersCollapsed(c => !c)}
              title={puzzleFiltersCollapsed ? 'Show filters' : 'Hide filters for a wider gallery'}>
              {puzzleFiltersCollapsed ? '▾ FILTERS' : '▴ FILTERS'}
            </button>
            <span className="orbit-font" style={{ fontSize: 10, color: 'var(--text2)', fontWeight: 700, letterSpacing: 1 }}>
              {searchResults.length} CARDS
            </span>
          </div>
          <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
            {/* Don't toggle overflowY during drag: hiding the native
                18px scrollbar reflows the `repeat(3, 1fr)` grid and
                visibly scales every card up for the duration of the
                drag. The gallery is already a scroll container — HTML5
                drag doesn't auto-scroll arbitrary children, only the
                window edges, so leaving overflow as `auto` is safe. */}
            <div className="pz-search-results" ref={searchResultsRef} style={{
              gridTemplateColumns: `repeat(${puzzleFiltersCollapsed ? 5 : 3}, 1fr)`,
              ...(isTouchDevice ? { scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } : {}),
            }}>
            {visibleResults.map((c) => {
              const img = cardImageUrl(c.name);
              return (
                // Schluessel ist NUR der Kartenname (in AVAILABLE_CARDS
                // eindeutig). Mit dem frueheren `c.name + i` verschob
                // jeder Tastendruck die Indizes, praktisch jede Zelle
                // bekam einen neuen Schluessel und React warf DOM-Knoten
                // samt <img> weg und baute sie neu auf. Stabile
                // Schluessel heisst: gefilterte Karten verschwinden,
                // bleibende behalten ihr Bild.
                <div key={c.name} className="pz-search-card" data-card-name={c.name}
                  onClick={!isTouchDevice ? () => { addToHand(c); if (window.playSFX) window.playSFX('draw'); setMobileSelected(null); } : undefined}
                  onTouchStart={(e) => touchDragStart(c.name, null, null, null, e)}
                  onTouchMove={touchDragMove}
                  onTouchEnd={(e) => { const wasDragging = touchDragRef.current?.dragging; touchDragEnd(e); if (!wasDragging) { e.preventDefault(); addToHand(c); if (window.playSFX) window.playSFX('draw'); setMobileSelected(null); } }}
                  draggable={!isTouchDevice} onDragStart={(e) => { setDragGhost(e, c.name); onDragStart(e, c.name, null, null); }} onDragEnd={onDragEnd}
                  onMouseEnter={() => showTooltip(c, 'right')} onMouseLeave={hideTooltip}
                  >
                  {img ? <img src={img} className="pz-search-card-img" draggable={false}
                    loading="lazy" decoding="async" /> : (
                    <div className="pz-search-card-text">
                      <span style={{ fontSize: 10, fontWeight: 700 }}>{c.name}</span>
                      <span style={{ fontSize: 8, color: 'var(--text2)' }}>{c.cardType}</span>
                    </div>
                  )}
                  <CardFoil card={c} />
                </div>
              );
            })}
            {searchResults.length === 0 && Object.values(puzzleFilters).some(v => v !== '') && (
              <div style={{ color: 'var(--text2)', fontSize: 12, textAlign: 'center', padding: 20, gridColumn: '1 / -1' }}>No cards found</div>
            )}
          </div>
          {/* ── Custom touch-draggable scrollbar (mobile) ── */}
          {isTouchDevice && (
            <div ref={customScrollRef} className="pz-custom-scrollbar"
              onTouchStart={scrollTrackTouch} onTouchMove={scrollTrackTouch}>
              <div ref={scrollThumbRef} className="pz-custom-scrollbar-thumb"
                onTouchStart={scrollThumbTouchStart}
                onTouchMove={scrollThumbTouchMove}
                onTouchEnd={scrollThumbTouchEnd} />
            </div>
          )}
          </div>
          </div></FoilKleinContext.Provider>
        </div>

        {/* ── Board ── */}
        {/* Don't toggle overflowY during drag — same reason as the
            gallery: hiding the native scrollbar reclaims its ~18 px
            of width into the content box, and because the battlefield
            inside is centered, that visibly shifts it to the right
            for the duration of the drag. HTML5 DnD doesn't auto-scroll
            arbitrary scroll containers, only the window, so leaving
            overflow as the default doesn't reintroduce any unwanted
            scrolling during drag. */}
        <div className="pz-board-wrap" ref={boardWrapRef}
          onDragOver={brettDragOver} onDragLeave={brettDragLeave} onDrop={brettDrop}>
          {/* ── Opponent Hand (always revealed, behind tooltips) ── */}
          <div className="pz-hand pz-hand-opp" style={{ position: 'relative', zIndex: 1, marginBottom: 'calc(4px * var(--board-scale))' }}
            onDragOver={(e) => {
              e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverZone('oppHand');
              if (dragHandSource === 'oppHand' && dragHandIdx != null) {
                setDropGap({ zone: 'oppHand', idx: tropfIndex(e.clientX, '[data-pz-hand="oppHand"]') });
              }
            }}
            onDragLeave={(e) => {
              // Kindwechsel ist kein Verlassen — siehe eigene Hand.
              if (e.currentTarget.contains(e.relatedTarget)) return;
              setDragOverZone(null); setDropGap(null);
            }}
            onDrop={handleOppHandDrop}>
            <PzAmbiance variant="hand" />
            <span className="pz-hand-label orbit-font">OPP HAND ({oppHand.length})</span>
            <div className="pz-hand-cards" data-pz-hand="oppHand" data-pz-ziel="oppHand hand:oppHand" data-pz-glow="hand"
              style={{ '--hand-max-lift': window.handFanMaxLift?.(oppHand.length, { seite: 'opp' }) ?? 0 }}>
              {oppHand.map((cardName, i) => {
                const img = cardImageMitStufe(cardName, oppHandLv[i]);
                // Gespiegelt zur eigenen Hand (Als Befund 28.8.).
                const gapPosOh = dropGap?.zone === 'oppHand'
                  ? (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
                  : null;
                const lueckeOh = gapPosOh === i
                  ? <div key={'ohgap' + i} className="pz-hand-gap" /> : null;
                const gezogenOh = ziehLaeuft && dragHandSource === 'oppHand' && dragHandIdx === i;
                return (
                  <React.Fragment key={'oh' + i}>{lueckeOh}
                  <div className={'pz-hand-card' + (gezogenOh ? ' pz-hand-card-dragging' : '') + (mobileSelected?.handSource === 'oppHand' && mobileSelected?.handIdx === i ? ' pz-hand-card-selected' : '')}
                    style={window.handFanStyle?.(i, oppHand.length, { seite: 'opp' })}
                    draggable={!isTouchDevice}
                    onDragStart={(e) => { setDragGhost(e, cardName); onDragStart(e, cardName, i, null, 'oppHand'); }} onDragEnd={onDragEnd}
                    onClick={!isTouchDevice ? () => {
                      if (mobileSelected?.handSource === 'oppHand' && mobileSelected?.handIdx === i) setMobileSelected(null);
                      else setMobileSelected({ cardName, handIdx: i, handSource: 'oppHand' });
                    } : undefined}
                    onTouchStart={(e) => touchDragStart(cardName, i, 'oppHand', null, e)}
                    onTouchMove={touchDragMove}
                    onTouchEnd={(e) => { const wasDragging = touchDragRef.current?.dragging; touchDragEnd(e); if (!wasDragging) { e.preventDefault(); /* v838: Doppeltipp entfernt zentral per contextmenu */ if (e.nativeEvent && e.nativeEvent._ppDoubleTap) return; if (mobileSelected?.handSource === 'oppHand' && mobileSelected?.handIdx === i) setMobileSelected(null); else setMobileSelected({ cardName, handIdx: i, handSource: 'oppHand' }); } }}
                    onContextMenu={(e) => { e.preventDefault(); removeFromOppHand(i); if (window.playSFX) window.playSFX('discard'); }}
                    onMouseEnter={() => { const c = getCard(cardName); if (c) showTooltip(c, 'left'); }}
                    onMouseLeave={hideTooltip}
                    >
                    <div className="pz-hand-card-inner">
                      {img ? <img src={img} className="pz-hand-card-img" draggable={false} /> : (
                        <div className="pz-hand-card-text"><span>{cardName}</span></div>
                      )}
                      <CardFoil card={getCard(cardName)} />
                    </div>
                  </div>
                  </React.Fragment>
                );
              })}
              {dropGap?.zone === 'oppHand'
                && (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx) >= oppHand.length
                && <div className="pz-hand-gap" />}
              {oppHand.length === 0 && <span style={{ color: 'var(--text2)', fontSize: 11 }}>Drag cards here for the opponent's hand.</span>}
            </div>
            {/* ── Vorrat des GEGNERS ────────────────────────────────
                Spiegelbild der eigenen Haelfte; erscheint, solange der
                GEGNER eine Ascended Crestina auf der Heldenreihe hat. */}
            {zeigeVorratOpp && (
              <div className="pz-hand-creation"
                onDragOver={(e) => {
                  e.preventDefault(); e.stopPropagation();
                  e.dataTransfer.dropEffect = 'move'; setDragOverZone('oppCreation');
                  if (dragHandSource === 'oppCreation' && dragHandIdx != null) {
                    setDropGap({ zone: 'oppCreation', idx: tropfIndex(e.clientX, '[data-pz-hand="oppCreationZone"]') });
                  }
                }}
                onDragLeave={(e) => {
                  e.stopPropagation();
                  if (e.currentTarget.contains(e.relatedTarget)) return;
                  setDragOverZone(null); setDropGap(null);
                }}
                onDrop={(e) => { e.stopPropagation(); handleOppCreationDrop(e); }}>
                <span className="pz-hand-label orbit-font">CREATION ({(players[1].creationZone || []).length})</span>
                <div className="pz-hand-cards" data-pz-hand="oppCreationZone" data-pz-ziel="oppCreation" data-pz-glow="gold-innen">
                  {(players[1].creationZone || []).map((cardName, i) => {
                    const img = cardImageUrl(cardName);
                    const gapPos = dropGap?.zone === 'oppCreation'
                      ? (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
                      : null;
                    const luecke = gapPos === i
                      ? <div key={'ocgap' + i} className="pz-hand-gap" /> : null;
                    const gezogen = ziehLaeuft && dragHandSource === 'oppCreation' && dragHandIdx === i;
                    return (
                      <React.Fragment key={'oc' + i}>{luecke}
                      <div className={'pz-hand-card pz-creation-card' + (gezogen ? ' pz-hand-card-dragging' : '')}
                        draggable={!isTouchDevice}
                        onDragStart={(e) => { setDragGhost(e, cardName); onDragStart(e, cardName, i, null, 'oppCreation'); }} onDragEnd={onDragEnd}
                        onContextMenu={(e) => { e.preventDefault(); removeFromOppCreation(i); if (window.playSFX) window.playSFX('discard'); }}
                        onMouseEnter={() => { const c = getCard(cardName); if (c) showTooltip(c, 'right'); }}
                        onMouseLeave={hideTooltip}>
                        <div className="pz-hand-card-inner">
                          {img ? <img src={img} className="pz-hand-card-img" draggable={false} /> : (
                            <div className="pz-hand-card-text"><span>{cardName}</span></div>
                          )}
                          <CardFoil card={getCard(cardName)} />
                        </div>
                      </div>
                      </React.Fragment>
                    );
                  })}
                  {dropGap?.zone === 'oppCreation'
                    && (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
                       >= (players[1].creationZone || []).length
                    && <div className="pz-hand-gap" />}
                  {(players[1].creationZone || []).length === 0 && (
                    <span style={{ color: 'var(--text2)', fontSize: 11 }}>Drag cards here — face-up.</span>
                  )}
                </div>
              </div>
            )}
            <HandNebenspalte
              si={1} seite="opp"
              gold={players[1].gold}
              onGold={(v) => updatePlayer(1, p => { p.gold = v; return p; })}
              selected={oppDebuffs}
              onChange={(next) => { setOppDebuffs(next); setValidated(false); }}
              isOpen={debuffMenuOpen === 'opp'}
              onToggle={() => setDebuffMenuOpen(debuffMenuOpen === 'opp' ? null : 'opp')}
              onClose={() => setDebuffMenuOpen(null)}
            />
          </div>

          <div className="pz-side-label orbit-font">OPPONENT</div>
          {/* ── Pseudo-3D ground plane (creator variant) ──────────────
              Mirrors .board-plane from the battle board: both sides +
              the area mid-row on one tilted plane, so the creator
              previews the exact in-battle perspective. Tuning differs
              (see .pz-board-plane in style.css): the creator has no
              vertical gap to fill — labels and hand bars sit directly
              against the rows — so it uses a centered pivot and a much
              smaller zoom than the battle board. HTML5 drag-&-drop hit
              testing honours 3D transforms, so all zone onDragOver/
              onDrop handlers keep working on the projected geometry. */}
          {/* pz-plane-clip: untransformed buffer between the scroll
              container (.pz-board-wrap) and the tilted plane — caps the
              horizontal scroll range at LAYOUT width in hscroll mode
              (same phantom-range fix as .board-plane-clip on the battle
              board: the plane's transformed border box would otherwise
              extend the scrollable region far past the last zone). */}
          <div className="pz-plane-clip">
          {/* Ambient motes — FIRST child: paints behind the tilted plane. */}
          <PzAmbiance variant="board" />
          {/* ★ v1202: AREA-HINTERGRUENDE IM CREATOR (Als Vorgabe 18.9.).
              Liegt eine Area in einer der beiden Zonen, zeichnet der
              Editor jetzt genau den Hintergrund, den das laufende Spiel
              auch zeigen wuerde — gleiche Komponente, gleiche Registry
              (`AreaBackgrounds` / `AREA_OVERLAYS` aus app-areas.jsx,
              ueber `window` exportiert). KEINE Kopie der Overlays hier:
              eine neue Area traegt sich in die Registry ein und
              erscheint damit automatisch auch im Creator.

              Platz in der Geschwisterfolge = Kampfbrett-Paritaet:
              Ambiente → Area-Hintergruende → Ebene. `.pz-plane-clip`
              ist position:relative OHNE eigenen Stapelkontext und die
              Ebene traegt ein transform, also malt sie wie ein
              Stapelkontext mit z-index 0 — die Reihenfolge ist reine
              DOM-Reihenfolge, die Hintergruende liegen unter Zonen und
              Karten. Die Schichten selbst sind pointerEvents:none,
              Drag/Drop auf die Zonen bleibt unberuehrt.

              Seitenzuordnung wie im Kampf: myIdx 0 = die untere Seite
              (YOU), oppIdx 1 = oben (OPPONENT). Damit landet bei zwei
              deckenden Areas die eigene links/unten und die gegnerische
              rechts/oben, genau wie im Spiel.

              Der Schalter in der Kopfleiste haengt die Schicht ganz aus
              (Als Vorgabe 18.9.) — die Overlays animieren dauerhaft, und
              beim Bauen soll man sie abschalten koennen. */}
          {showAreaBgs && <AreaBackgrounds areaZones={areaZones} myIdx={0} oppIdx={1} spielstand={{ doomCounters }} />}
          <div className="pz-board-plane">
          <FoilBrettContext.Provider value={true}>
          {renderSide(1, true)}

            {/* Mid-row → zero-height fold (battle parity): area zones
                straddle the fold line and cost NO vertical layout space.
                v21: positions are derived from STATE, not measured. The
                measured-variable approach (v16–v20) kept failing on
                timing: any pass that changed the layout frame (island
                add/remove, latch flips, scale writes) could leave the
                CSS vars one frame stale and the zones parked over other
                columns. This flow layout cannot go stale by
                construction — each spacer group replicates the hero
                row's column width exactly (maxLeft + maxRight + 3
                zone-width elements: left island pads + lead spacer +
                hero + surprise + right island pads, straight from
                columnLayout), so the area zones sit in the inter-column
                gaps for ANY island configuration, re-rendered by React
                on every state change. z-index lifts the zones above the
                sibling sides so their halves stay hoverable/droppable. */}
            <div className="board-row pz-area-fold">
              {[0, 1, 2].flatMap(hi => {
                const { maxLeft, maxRight } = columnLayout[hi];
                const group = (
                  <div key={'fg' + hi} className="board-hero-group">
                    {Array.from({ length: maxLeft + maxRight + 3 }).map((_, s) => <div key={s} className="board-zone-spacer" />)}
                  </div>
                );
                if (hi === 2) return [group];
                const si = hi; // gap 0 → your area, gap 1 → opp area
                // ★ v1051: AREA-STAPEL im Editor. Dieselbe Optik wie im
                // Spiel (`.board-area-stack`, `--area-stack-offset`),
                // damit der Autor sieht, was er baut.
                //
                // Die Zonen-Huelle traegt den Ablegen-Platz am ENDE des
                // Stapels (`zh(..., laenge)`) — ein Drop irgendwo in der
                // Zone haengt also an, statt einen Platz zu ueberschreiben.
                // Jede Karte bekommt ihre EIGENEN Griffe mit ihrem
                // Stapelplatz: Rechtsklick entfernt genau sie, Ziehen
                // bewegt genau sie.
                const azStack = areaZones[si] || [];
                const zone = (
                  <div key={'az' + si} className="board-zone pz-area-zone" style={{ ...(zs('area') || {}), borderColor: 'rgba(252,28,95,.5)', backgroundColor: zs('area') ? undefined : 'rgba(252,28,95,.08)', ...hl('area', si, 0, azStack.length) }} {...zh('area', si, 0, azStack.length)}>
                    {azStack.length > 0 ? (
                      <div className="board-area-stack">
                        {azStack.map((nm, ai) => {
                          // ★ NUR die Griffe, die der EINZELNEN Karte
                          // gehoeren: Ziehen und Entfernen. Ablegen,
                          // Klicken und Dragover bleiben ALLEIN bei der
                          // Zonen-Huelle.
                          //
                          // Der ganze `zh(...)`-Satz hier war ein Fehler:
                          // ein Drop auf eine Karte lief erst durch ihren
                          // eigenen Handler und blubberte dann zur Zone —
                          // `handleDrop` feuerte also ZWEIMAL. Weil beide
                          // Aufrufe dieselbe (noch nicht aktualisierte)
                          // Zone aus dem Closure lasen, bestanden beide
                          // die Legalitaetspruefung und haengten an:
                          // zwei Kopien auf einen Schlag. Derselbe Weg
                          // haette ausserdem zwei Handkarten verbraucht.
                          const g = zh('area', si, 0, ai);
                          return (
                            <div key={nm + ':' + ai} className="board-area-stack-card"
                              style={{ top: `calc(var(--area-stack-offset) * ${ai})`, cursor: (nm === 'Doom Clock' || nm === 'Pyramid of Schemers') ? 'pointer' : undefined }}
                              data-pz-zone={g['data-pz-zone']}
                              data-pz-gezogen={g['data-pz-gezogen']}
                              draggable={g.draggable}
                              onDragStart={g.onDragStart}
                              onDragEnd={g.onDragEnd}
                              onContextMenu={g.onContextMenu}
                              // ★ Als Vorgabe 27.10.: TOUCH-Ziehen fuer die Karten im Area-Stapel (Ziehen, Tippen = Doom-Clock-Editor,
                              // Doppeltipp = entfernen) — dieselben Griffe wie jede andere Zonenkarte (`zh`). Laeuft gerade ein Platzieren per
                              // Antippen oder die Alliance-Wahl, soll der Tipp wie bisher als Klick zur Zonen-Huelle durch (dort liegt das
                              // Ablegen): dann nur das Ziehen-Ende, kein `preventDefault` auf den Klick.
                              onTouchStart={g.onTouchStart}
                              onTouchMove={g.onTouchMove}
                              onTouchEnd={(e) => {
                                if (mobileSelected || allianceLink) { touchDragEnd(e); return; }
                                g.onTouchEnd?.(e);
                              }}
                              // ★ v1422 (Als Befund 25.9.): der Linksklick
                              // lief bisher nur ueber die Zonen-Huelle, und
                              // die zeigt auf den LEEREN Platz am Stapelende
                              // (Ablegen haengt an) — die Doom Clock war so
                              // nie anklickbar. Die Karte oeffnet ihren
                              // Editor jetzt selbst; laeuft gerade ein
                              // Platzieren (Tippen am Telefon) oder die
                              // Alliance-Wahl, geht der Klick wie bisher an
                              // die Zone weiter.
                              onClick={(e) => {
                                if (mobileSelected || allianceLink) return;
                                if (nm !== 'Doom Clock' && nm !== 'Pyramid of Schemers') return;
                                e.stopPropagation();
                                oeffneAreaEditor(si, ai);
                              }}>
                              <BoardCard cardName={nm} />
                              {nm === 'Pyramid of Schemers' && (
                                <span className="board-zone-badge" style={{ pointerEvents: 'auto' }}
                                  onMouseEnter={(e) => window.showGameTooltip?.(e, window.PP_PYRAMID_TIP)} onMouseLeave={() => window.hideGameTooltip?.()}>🪙{pyramidPaid[si] ?? 0}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : <div className="board-zone-empty">{si === 0 ? 'Your Area' : 'Opp Area'}</div>}
                  </div>
                );
                return [group, zone];
              })}
            </div>

            {renderSide(0, false)}
          </FoilBrettContext.Provider>
          </div>{/* /pz-board-plane */}
          </div>{/* /pz-plane-clip */}
          <div className="pz-side-label orbit-font">YOU</div>

          {/* ── Staging Hand: kept inside the board column so it only spans
               the board width (mirroring the opponent's hand bar at the top)
               instead of the full screen — this frees the area beneath the
               gallery, which now fills the full height. ── */}
          <div className="pz-hand" style={{ position: 'relative', zIndex: 10000 }}
        onDragOver={(e) => {
          e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverZone('hand');
          // Zieh-Luecke nur beim UMSORTIEREN innerhalb der Hand — beim
          // Hereinziehen von aussen waere sie irrefuehrend, die Karte
          // haengt sich dort hinten an.
          if (dragHandSource === 'hand' && dragHandIdx != null) {
            setDropGap({ zone: 'hand', idx: tropfIndex(e.clientX, '[data-pz-hand="hand"]') });
          }
        }}
        onDragLeave={(e) => {
          // ★ 28.8., DIE Ursache des Flackerns (Als Verdacht bestaetigt:
          // „ist der Container fundamental anders?").
          //
          // `dragleave` feuert am Container AUCH DANN, wenn der Zeiger
          // nur auf ein KINDelement wechselt — also bei jeder Karte,
          // ueber die man zieht. Damit lief: Luecke weg → Reihe
          // aendert sich → `dragover` → Luecke wieder da → naechste
          // Karte → Luecke weg … im Takt der Mausbewegung.
          //
          // Das Spiel kennt das Problem nicht, weil es GAR KEIN
          // dragleave hat: dort laeuft ein eigener Maus-Zug ueber
          // mousemove. Das ist der fundamentale Unterschied — nicht
          // das Styling, an dem ich zweimal vergeblich gedreht habe.
          //
          // Nur raeumen, wenn der Zeiger den Container WIRKLICH
          // verlassen hat.
          if (e.currentTarget.contains(e.relatedTarget)) return;
          setDragOverZone(null); setDropGap(null);
        }}
        onDrop={handleHandDrop}>
        <PzAmbiance variant="hand" />
        <span className="pz-hand-label orbit-font">HAND ({hand.length})</span>
        <div className="pz-hand-cards" data-pz-hand="hand" data-pz-ziel="hand hand:hand" data-pz-glow="hand"
          style={{ '--hand-max-lift': window.handFanMaxLift?.(hand.length) ?? 0 }}>
          {hand.map((cardName, i) => {
            const img = cardImageMitStufe(cardName, handLv[i]);
            // Zieh-Luecke VOR diesem Platz, wenn der Zeiger hier steht.
            // ★ Der Index kommt OHNE die gezogene Karte; hier steht sie
            // aber noch drin. Deshalb `+1` ab dem Ursprung — dieselbe
            // Umrechnung wie `displayHand` im Spiel. Ohne sie war die
            // letzte Position unerreichbar (Als Befund 28.8.).
            const gapPos = dropGap?.zone === 'hand'
              ? (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
              : null;
            const luecke = gapPos === i
              ? <div key={'gap' + i} className="pz-hand-gap" /> : null;
            const gezogen = ziehLaeuft && dragHandSource === 'hand' && dragHandIdx === i;
            return (
              <React.Fragment key={i}>{luecke}
              <div className={'pz-hand-card' + (gezogen ? ' pz-hand-card-dragging' : '') + (mobileSelected?.handSource === 'hand' && mobileSelected?.handIdx === i ? ' pz-hand-card-selected' : '')}
                style={window.handFanStyle?.(i, hand.length, { seite: 'me' })}
                draggable={!isTouchDevice}
                onDragStart={(e) => { setDragGhost(e, cardName); onDragStart(e, cardName, i, null, 'hand'); }} onDragEnd={onDragEnd}
                onClick={!isTouchDevice ? () => {
                  if (mobileSelected?.handSource === 'hand' && mobileSelected?.handIdx === i) setMobileSelected(null);
                  else setMobileSelected({ cardName, handIdx: i, handSource: 'hand' });
                } : undefined}
                onTouchStart={(e) => touchDragStart(cardName, i, 'hand', null, e)}
                onTouchMove={touchDragMove}
                onTouchEnd={(e) => { const wasDragging = touchDragRef.current?.dragging; touchDragEnd(e); if (!wasDragging) { e.preventDefault(); /* v838: Doppeltipp entfernt zentral per contextmenu */ if (e.nativeEvent && e.nativeEvent._ppDoubleTap) return; if (mobileSelected?.handSource === 'hand' && mobileSelected?.handIdx === i) setMobileSelected(null); else setMobileSelected({ cardName, handIdx: i, handSource: 'hand' }); } }}
                onContextMenu={(e) => { e.preventDefault(); removeFromHand(i); if (window.playSFX) window.playSFX('discard'); }}
                onMouseEnter={() => { const c = getCard(cardName); if (c) showTooltip(c, 'left'); }}
                onMouseLeave={hideTooltip}
                >
                <div className="pz-hand-card-inner">
                  {img ? <img src={img} className="pz-hand-card-img" draggable={false} /> : (
                    <div className="pz-hand-card-text"><span>{cardName}</span></div>
                  )}
                  <CardFoil card={getCard(cardName)} />
                </div>
              </div>
              </React.Fragment>
            );
          })}
          {dropGap?.zone === 'hand'
            && (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx) >= hand.length
            && <div className="pz-hand-gap" />}
          {hand.length === 0 && <span style={{ color: 'var(--text2)', fontSize: 11 }}>{isTouchDevice ? 'Search → tap to add. Tap card, then tap zone to place.' : 'Search → click to add or drag directly onto the board. Right-click to remove.'}</span>}
        </div>
        {/* ── Crestinas Vorrat, zweite Haelfte der Handzone ──────────
            Erscheint, solange „True Fairy Crestina" auf der eigenen
            Heldenreihe steht (Als Vorgabe 28.8.). Die Aufteilung ist
            dieselbe wie im Spiel: 66 % Hand, 33 % Vorrat — hier ueber
            `flex` an den beiden Kaesten, weil die Editor-Handzone
            eigene Klassen hat.
            Karten koennen NICHT zwischen Hand und Vorrat wechseln
            (Als Regel 28.8.); `handleCreationDrop` weist einen Zug aus
            der Hand still ab. */}
        {zeigeVorrat && (
          <div className="pz-hand-creation"
            // ★ 28.8., Als Befund: „beim Drag in die Creation-Zone wird
            // noch die normale Hand gehighlightet". Der Kasten liegt
            // INNERHALB von `.pz-hand`, und dessen `onDragOver` feuert
            // beim Hochblubbern NACH diesem hier — es setzte die
            // Markierung also gleich wieder auf 'hand' zurueck.
            // `stopPropagation` an allen drei Ereignissen, sonst
            // gewinnt der Elternhandler auch beim Ablegen und die
            // Karte landete in der Hand statt im Vorrat.
            onDragOver={(e) => {
              e.preventDefault(); e.stopPropagation();
              e.dataTransfer.dropEffect = 'move'; setDragOverZone('creation');
              if (dragHandSource === 'creation' && dragHandIdx != null) {
                setDropGap({ zone: 'creation', idx: tropfIndex(e.clientX, '[data-pz-hand="creationZone"]') });
              }
            }}
            onDragLeave={(e) => {
              e.stopPropagation();
              // Siehe Hand: nur bei echtem Verlassen raeumen.
              if (e.currentTarget.contains(e.relatedTarget)) return;
              setDragOverZone(null); setDropGap(null);
            }}
            onDrop={(e) => { e.stopPropagation(); handleCreationDrop(e); }}>
            <span className="pz-hand-label orbit-font">CREATION ({(players[0].creationZone || []).length})</span>
            <div className="pz-hand-cards" data-pz-hand="creationZone" data-pz-ziel="creation" data-pz-glow="gold-innen">
              {(players[0].creationZone || []).map((cardName, i) => {
                const img = cardImageUrl(cardName);
                // Siehe Hand: Umrechnung zwischen den beiden Index-Raeumen.
                const gapPosCz = dropGap?.zone === 'creation'
                  ? (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
                  : null;
                const luecke = gapPosCz === i
                  ? <div key={'czgap' + i} className="pz-hand-gap" /> : null;
                const gezogen = ziehLaeuft && dragHandSource === 'creation' && dragHandIdx === i;
                return (
                  <React.Fragment key={'cz' + i}>{luecke}
                  <div className={'pz-hand-card pz-creation-card' + (gezogen ? ' pz-hand-card-dragging' : '')}
                    draggable={!isTouchDevice}
                    onDragStart={(e) => { setDragGhost(e, cardName); onDragStart(e, cardName, i, null, 'creation'); }} onDragEnd={onDragEnd}
                    onContextMenu={(e) => { e.preventDefault(); removeFromCreation(i); if (window.playSFX) window.playSFX('discard'); }}
                    onMouseEnter={() => { const c = getCard(cardName); if (c) showTooltip(c, 'left'); }}
                    onMouseLeave={hideTooltip}>
                    <div className="pz-hand-card-inner">
                      {img ? <img src={img} className="pz-hand-card-img" draggable={false} /> : (
                        <div className="pz-hand-card-text"><span>{cardName}</span></div>
                      )}
                      <CardFoil card={getCard(cardName)} />
                    </div>
                  </div>
                  </React.Fragment>
                );
              })}
              {dropGap?.zone === 'creation'
                && (dragHandIdx != null && dropGap.idx >= dragHandIdx ? dropGap.idx + 1 : dropGap.idx)
                   >= (players[0].creationZone || []).length
                && <div className="pz-hand-gap" />}
              {(players[0].creationZone || []).length === 0 && (
                <span style={{ color: 'var(--text2)', fontSize: 11 }}>
                  Drag cards here — playable like hand cards, face-up.
                </span>
              )}
            </div>
          </div>
        )}
        <HandNebenspalte
          si={0} seite="me"
          gold={players[0].gold}
          onGold={(v) => updatePlayer(0, p => { p.gold = v; return p; })}
          selected={meDebuffs}
          onChange={(next) => { setMeDebuffs(next); setValidated(false); }}
          isOpen={debuffMenuOpen === 'me'}
          onToggle={() => setDebuffMenuOpen(debuffMenuOpen === 'me' ? null : 'me')}
          onClose={() => setDebuffMenuOpen(null)}
        />
          </div>
        </div>
      </div>

      {/* ── Card Tooltip Panel ── */}
      {tooltipCard && (
        // ★ ÜBER DER HAND (v1032, Als Befund 12.9.): `.board-tooltip`
        // liegt auf z-index 9999, die Staging-Hand des Puzzle-Editors
        // aber auf 10000 — der Tooltip verschwand also samt Kartentext
        // hinter den Handkarten. Der Aufschlag steht HIER statt im
        // gemeinsamen CSS, weil er eine Eigenart dieses Editors
        // ausgleicht: im Spielbrett gibt es keine Hand auf 10000, und
        // eine Anhebung dort koennte andere Ebenen stoeren. 10020 liegt
        // ueber Hand (10000) und Debuff-Klappe (10001), aber unter dem
        // Entfernen-Knopf (999999).
        // Offener Dialog (Stapelansicht, Bearbeiten …): der Schleier steht dann auf 10085 und der Tooltip
        // gehoert DARUEBER (v1269-Regel `body:has(.modal-overlay) .board-tooltip`, 10086). Der Inline-Wert
        // schlug sie bisher — deshalb liegt er jetzt in einer Variable, die diese Regel mit anhebt.
        <div className="board-tooltip" style={{ zIndex: 'var(--pz-tooltip-z, 10020)', ...(tooltipSide === 'right'
          ? { left: PZ_PANEL_W, right: 'auto', borderLeft: '1px solid var(--accent)', borderRight: 'none' }
          : {
              // Deckungsgleich mit der Card Gallery statt "ungefaehr
              // darueber": die Galerie beginnt exakt hinter der
              // Filterspalte (200px + 1px Rahmen) und endet mit dem
              // Suchpanel bei 580px. Fruehere Werte waren `left: 220` bei
              // fester Breite 360 aus `.board-tooltip` — der rechte Rand
              // sass damit richtig, der linke ~19px zu weit rechts, und
              // ein Streifen Galerie schaute darunter hervor.
              // Bei eingeklappten Filtern faengt die Galerie bei 0 an,
              // dann waechst der Tooltip entsprechend mit.
              left: galleryLeft,
              width: PZ_PANEL_W - galleryLeft,
              right: 'auto',
              borderRight: '1px solid var(--accent)',
              borderLeft: 'none',
              boxShadow: '4px 0 20px rgba(0,0,0,.8)',
            }) }}>
          <CardTooltipContent card={tooltipCard}>
            {tooltipCard.cardType === 'Ascended Hero' && ascensionMap[tooltipCard.name] &&
              <div style={{ fontSize: 13, color: '#f821e3', marginTop: 6 }}>Base Hero: {ascensionMap[tooltipCard.name]}</div>}
          </CardTooltipContent>
        </div>
      )}

      {/* ── Pile Viewer Modal ── */}
      {viewPile && (() => {
        const pile = players[viewPile.si][viewPile.key] || [];
        const labels = { discardPile: 'Discard Pile', deletedPile: 'Deleted Pile', mainDeck: 'Deck', potionDeck: 'Potion Deck', sideDeck: 'Side Deck', coolnessStack: 'Coolness Stack', creationZone: 'Creation Zone' };
        const sideLabel = viewPile.si === 0 ? 'You' : 'Opponent';
        if (pile.length === 0) { setViewPile(null); return null; }
        return (
          <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewPile(null); }}>
            {/* v1300: dieselbe Dialogbreite wie die Stapelansicht im Spiel
                (`deck-viewer-modal`) — ohne sie schrumpfte der Kasten auf
                seinen Inhalt und das Raster wurde schmal. */}
            <div className="modal deck-viewer-modal" style={{ maxWidth: 600, padding: 20, maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 className="orbit-font" style={{ fontSize: 13, color: 'var(--accent)' }}>{sideLabel} — {labels[viewPile.key] || viewPile.key} ({(() => {
                  const q = pileSuche.trim().toLowerCase();
                  if (!q) return pile.length;
                  const n = pile.filter(c => c.toLowerCase().includes(q)).length;
                  return `${n}/${pile.length}`;
                })()})</h3>
                <button className="btn" style={{ padding: '4px 10px', fontSize: 10 }} onClick={() => { setViewPile(null); setPileSuche(''); }}>✕ CLOSE</button>
              </div>
              {/* Suchleiste (Als Vorgabe 17.8.). Gefiltert wird nur die
                  ANZEIGE — Ziehen, Umsortieren und Entfernen arbeiten
                  weiter auf dem echten Stapelindex, deshalb wandert
                  `idx` aus dem Original mit und wird nicht neu vergeben. */}
              <input
                className="db-filter-input"
                placeholder="Search name..."
                value={pileSuche}
                autoFocus
                onChange={(e) => setPileSuche(e.target.value)}
                style={{ marginBottom: 10, width: '100%' }}
              />
              <HintergrundPause />
              {/* ★ v1300 (Als Befund 23.9.: „die Karten werden sehr unschoen
                  uebereinander dargestellt … im echten Spiel sieht das Deck
                  deutlich besser aus"). Die Stapelansicht lieh sich bisher die
                  Klasse der HANDkarten (`pz-hand-card`) — deren Flex-Basis und
                  Mindestbreite kommen aus dem Handmass und ueberstimmen die
                  Kachelgroesse: die Karten wurden breiter als 5:7 und von
                  `object-fit: cover` oben und unten beschnitten. Jetzt dasselbe
                  Raster und dieselbe Karte wie im Spiel (`PileGrid` + `CardMini`,
                  inkl. leichter Foil-Schicht). Der Tooltip kommt ueber den
                  gemeinsamen Setter (`_boardTooltipSetter`), den der Editor
                  selbst stellt — wie bisher links. Ziehen zum Umsortieren und
                  Rechtsklick zum Entfernen bleiben an der Huelle. */}
              <div className="pz-pile-liste" style={{ flex: 1, overflowY: 'auto', minHeight: 0, padding: 4 }}>
                <PileGrid>
                  {pile
                    .map((cardName, idx) => ({ cardName, idx }))
                    .filter(({ cardName }) => !pileSuche.trim()
                      || cardName.toLowerCase().includes(pileSuche.trim().toLowerCase()))
                    .map(({ cardName, idx }) => {
                    const card = getCard(cardName);
                    return (
                      <div key={idx} className="pz-pile-card" data-pile-idx={idx}
                        style={{ position: 'relative', width: '100%', height: 120, userSelect: 'none', touchAction: 'pan-y',
                          ...(pileZug && pileZug.ziel === idx && pileZug.von !== idx ? { outline: '3px solid var(--accent)', outlineOffset: -3 } : null),
                          ...(pileZug && pileZug.von === idx ? { outline: '2px dashed var(--accent)', outlineOffset: -2 } : null) }}
                        onPointerDown={(e) => pileZugStart(e, viewPile.si, viewPile.key, idx)}
                        onContextMenu={(e) => { e.preventDefault(); removePileCard(viewPile.si, viewPile.key, idx); }}
                        >
                        {card ? (
                          <CardMini card={card} onClick={() => {}} style={{ width: '100%', height: '100%' }} />
                        ) : (
                          <div className="pz-hand-card-text"><span>{cardName}</span></div>
                        )}
                      </div>
                    );
                  })}
                </PileGrid>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Stat Editor Modal ── */}
      {editTarget && (() => {
        // Biomancy Token edit branch — Potion-in-support tokens replace
        // the full stat editor with a minimal level picker. Everything
        // else (HP input, status/buff lists) is suppressed: the level
        // fully determines HP + damage.
        const _editP = players[editTarget.si];
        const _editCards = editTarget.zt === 'support' ? (_editP.supportZones[editTarget.hi]?.[editTarget.slot] || []) : [];
        const _editCard = _editCards.length ? getCard(_editCards[0]) : null;
        const isBiomancyTokenEdit = editTarget.zt === 'support' && _editCard?.cardType === 'Potion';
        // ── Kopfzeile: HP (bei Helden auch Max HP / ATK) und alle Counter dieser Karte ──
        // HP-Feld nicht bei Biomancy Tokens, Abilities in Support Zonen (Xal) und reinen Ausrüstungen / Anhängseln (Equipment, Attachments ohne Creature-Subtyp — die haben keine
        // HP; Pollution Spewer & Co. mit Creature-Subtyp behalten sie).
        const _sub = pzSubtypeImBrett(_editCard);
        const _subIstCreature = _sub.split('/').map(x => x.trim()).includes('creature');
        const _istAnhaengsel = editTarget.zt === 'support' && _editCard?.cardType === 'Spell' && _sub === 'attachment';
        const _istAusruestung = editTarget.zt === 'support' && _editCard?.cardType === 'Artifact' && _sub === 'equipment';
        const _istAbility = editTarget.zt === 'support' && _editCard?.cardType === 'Ability';
        const hideHp = isBiomancyTokenEdit || _istAbility || ((_istAnhaengsel || _istAusruestung) && !_subIstCreature);
        // Counter: jeder, dessen Zustand nicht `null` ist, wird ein kleines Feld (Reihenfolge = Reihenfolge hier). Die Zustände setzt `openStatEditor` je Karte; Speicherorte:
        // `_creatureStatuses[hi-slot].<feld>` bzw. am Helden (`hero._…Counters`) — unverändert, nur die Darstellung ist neu.
        const zaehlerFelder = [];
        const feld = (key, icon, label, wert, setze, farbe, tip, schritt) => { if (wert != null) zaehlerFelder.push({ key, icon, label, wert, setze, farbe, tip, schritt }); };
        feld('applause', '👏', 'Applause', editApplause, setEditApplause, '#fad54a', 'Applause Counters on this Creature at the start of the puzzle.');
        feld('bomb', '💣', 'Bomb', editBunnyBombCounter, setEditBunnyBombCounter, '#e37435', `Bunny Bombs: explodes for ${(editBunnyBombCounter || 0) * 20} damage to every target on the board when defeated (20 per Bomb Counter).`);
        feld('demon', '😈', 'Demon', editDemonCounter, setEditDemonCounter, '#c98aff', `Horned Demon's strike deals ${(editDemonCounter || 0) * 50} damage (50 per Demon Counter).`);
        feld('skull', '💀', 'Skull', editSkullCounter, setEditSkullCounter, '#b9b9b9', `Hot Skull Potato: when it explodes it deals ${50 + (editSkullCounter || 0) * 50} damage (50 + 50 per Skull Counter).`);
        feld('statue', '🗿', 'Hand slot', editStatueSlot, setEditStatueSlot, '#75f091', 'Ancient Guardian Statue: the hand slot (1 = leftmost, 0 = none) of the Spell it searched. That card starts the puzzle permanently revealed and tied to this Statue (its level is reduced at the end of each of its owner’s turns); set its starting level by clicking the hand card — starting level 0 means “already lowered to 0 by the Statue”: it counts as an additional Action while the Statue works.');
        feld('pythia', '🔮', 'Pythia', editPythiaCounter, setEditPythiaCounter, '#68fdc1', 'Pythia Counters on this card at the start of the puzzle. The THIRD counter (placed at the start of its controller’s turn) defeats the foreseen target.');
        if (!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Cute Hydra') {
          feld('head', '🐲', 'Heads', editHeadCounter, setEditHeadCounter, '#f7e0b5', "Head Counters: cap the number of different targets Hydra's once-per-turn strike can hit.");
        }
        feld('balance', '⚖️', 'Balance', editBalanceCounter, setEditBalanceCounter, '#ffd066', 'Balance Counters: number of cards Charm of Balance lets the player draw on activation.');
        feld('change', '🌌', 'Change', editChangeCounter, setEditChangeCounter, '#c98aff', 'Change Counters: Cosmic Depths counters this card starts the puzzle with — spendable on turn 1.');
        feld('evolution', '🧬', 'Evolution', editEvolutionCounter, setEditEvolutionCounter, '#68fdc1', 'Evolution Counters (Waflav): the archetype’s whole resource. Ascension costs: Stormkissed 1 · Flamebathed / Swampborne / Thunderstruck 2 · Deep-Drowned 4.');
        feld('invest', '🪙', 'Invest', editInvestCounter, setEditInvestCounter, '#fbe181', `Invest Counters (Logan): cash in at end of turn for ${editInvestCounter || 0} Gold or ${(editInvestCounter || 0) * 5} damage. Lost entirely at 0 Gold.`);
        feld('prey', '🦂', 'Prey', editPreyCounter, setEditPreyCounter, '#f29a3e', `Prey Counters (Serket): the once-per-turn sting deals ${(editPreyCounter || 0) * 20} damage (20 per counter). Sacrificing a target you control adds 1, a Hero 3.`);
        feld('luck', '🍀', 'Luck', editLuckCounter, setEditLuckCounter, '#75f091', 'Luck Counters: Lucky Puppet Laki may remove ALL Luck Counters to redirect an opponent’s card or effect chosen on a lucky target.');
        feld('preserve', '🔒', 'Preserve', editPreserveCounter, setEditPreserveCounter, '#7bbeea', 'Preserve Counters: Preserving Puppet Vinny may remove ALL Preserve Counters to negate an opponent’s card or effect on preserved Creatures.');
        {
          // Generische Counter (Skript-Deklaration `puzzleCounters`): ein Feld je deklariertem Zähler, Obergrenze `max` der Karte.
          const _gd = editTarget.zt === 'hero' ? pzZaehlerDefs(_editP.heroes[editTarget.hi]?.name, true) : pzZaehlerDefs(_editCards[0], false);
          for (const d of _gd) {
            if (!editGen || editGen[d.key] == null) continue;
            zaehlerFelder.push({ key: 'gen:' + d.key, icon: d.icon, label: d.label.replace(/ Counters?$/, ''), wert: editGen[d.key], max: d.max,
              setze: (v) => setEditGen(g => ({ ...(g || {}), [d.key]: Math.min(d.max, Math.max(0, v)) })), farbe: '#f29a3e', tip: `${d.label} on this card at the start of the puzzle (0–${d.max}).` });
          }
        }
        feld('diamond', '💎', 'Self Dmg', editDiamondLoss, setEditDiamondLoss, '#6be9fa', 'Diamond, the Keeper of Peace: Self Damage inflicted so far — HP lost due to her own effect (150+ is the Ascension condition). The buttons change it by 30.', 30);
        // Karte des Helden rechts neben dem Fenster; ein Klick darauf öffnet die Skin-Wahl (nur freigeschaltete Skins). Übernommen mit SAVE.
        const skinHeld = editTarget.zt === 'hero' ? players[editTarget.si]?.heroes?.[editTarget.hi]?.name : null;
        const skinOpts = skinHeld ? (window.SKINS_DB?.[skinHeld] || []).filter(sk => ownedSkinIds.includes(sk)) : [];
        const skinBild = (sk) => sk ? window.skinImageUrl(sk) : cardImageUrl(skinHeld);
        const klick = () => { if (window.playSFX) window.playSFX('ui_click'); };
        return (<>
        <div className="modal-overlay pz-edit-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditTarget(null); }}>
          <div className="modal" style={{ maxWidth: 400, padding: 20, maxHeight: '80vh', overflowY: 'auto' }}>
            <h3 className="orbit-font" style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 14 }}>
              {isBiomancyTokenEdit ? 'EDIT BIOMANCY TOKEN' : ('EDIT ' + (editTarget.zt === 'hero' ? 'HERO' : 'CREATURE') + ' STATS')}
            </h3>
            {(!hideHp || zaehlerFelder.length > 0) && (
              <div className="pz-statzeile">
                {!hideHp && (
                  <label className="pz-feld">
                    <span className="pz-feld-label" style={{ color: '#ec2d62' }}>HP</span>
                    <input className="input pz-zahl pz-zahl-einzeln" type="number" max={PZ_ZAHL_MAX} value={editHp}
                      onChange={(e) => setEditHp(e.target.value === '' ? '' : String(Math.min(PZ_ZAHL_MAX, parseInt(e.target.value, 10) || 0)))}
                      onKeyDown={(e) => e.key === 'Enter' && saveStats()} autoFocus />
                  </label>
                )}
                {!hideHp && editTarget.zt === 'hero' && (
                  <label className="pz-feld">
                    <span className="pz-feld-label" style={{ color: '#e37435' }}>MAX HP</span>
                    <input className="input pz-zahl pz-zahl-einzeln" type="number" max={PZ_ZAHL_MAX} value={editMaxHp}
                      onChange={(e) => setEditMaxHp(e.target.value === '' ? '' : String(Math.min(PZ_ZAHL_MAX, parseInt(e.target.value, 10) || 0)))}
                      onKeyDown={(e) => e.key === 'Enter' && saveStats()} />
                  </label>
                )}
                {!hideHp && editTarget.zt === 'hero' && (
                  <label className="pz-feld">
                    <span className="pz-feld-label" style={{ color: '#a5b0c0' }}>ATK</span>
                    <input className="input pz-zahl pz-zahl-einzeln" type="number" max={PZ_ZAHL_MAX} value={editAtk}
                      onChange={(e) => setEditAtk(e.target.value === '' ? '' : String(Math.min(PZ_ZAHL_MAX, parseInt(e.target.value, 10) || 0)))}
                      onKeyDown={(e) => e.key === 'Enter' && saveStats()} />
                  </label>
                )}
                {zaehlerFelder.map(f => (
                  <PzZaehlerFeld key={f.key} icon={f.icon} label={f.label} wert={f.wert} setze={f.setze} farbe={f.farbe} tip={f.tip} schritt={f.schritt} max={f.max} onEnter={saveStats} />
                ))}
              </div>
            )}
            {isBiomancyTokenEdit && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Biomancy Level</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {[1, 2, 3].map(lv => {
                    const stats = { 1: 40, 2: 60, 3: 80 }[lv];
                    const active = (editBiomancyLevel || 1) === lv;
                    return (
                      <button key={lv} className={'btn ' + (active ? 'btn-success' : '')}
                        style={{ flex: 1, padding: '10px 0', fontSize: 12, borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                        onClick={() => setEditBiomancyLevel(lv)}>
                        Biomancy Level {lv}
                        <div style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>{stats} HP / {stats} dmg</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {!isBiomancyTokenEdit && editTarget.zt === 'hero' && (() => {
              const h = players[editTarget.si].heroes[editTarget.hi];
              const isDead = h && h.hp <= 0;
              return (
                // ★ 18.8., Als Vorgabe „der Defeat-Button sollte rot
                // sein": die Klasse war schon `btn-danger`, aber im
                // Modal faerbt `.modal .btn-danger` nur die Fuellung mit
                // 12% Rot ein — der Knopf sah damit aus wie jeder
                // andere. Der Abriss-Knopf bekommt jetzt eine VOLLE rote
                // Fuellung (`btn-danger-solid`), die Wiederbelebung
                // bleibt gruen.
                <button className={'btn ' + (isDead ? 'btn-success' : 'btn-danger btn-danger-solid')}
                  style={{ width: '100%', padding: '6px 0', fontSize: 11, marginBottom: 12 }}
                  onClick={toggleHeroDead}>
                  {isDead ? '❤️ REVIVE (set HP to Max)' : '💀 DEFEAT (set HP to 0)'}
                </button>
              );
            })()}
            {/* Dream-Landers Hero attach toggle — visible only for the
                attach-eligible Creatures listed in ATTACHABLE_HERO_PAIRS.
                Toggling sets the `attachedHero` flag in
                `_creatureStatuses[hi-slot]`, which the server's puzzle
                loader picks up to invoke the Creature's `onAttachHero`
                so HP / counter bumps land identically to a live attach. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard && ATTACHABLE_HERO_PAIRS[_editCard.name] && (() => {
              const heroName = ATTACHABLE_HERO_PAIRS[_editCard.name];
              const attached = !!editAttachedHero;
              return (
                <button className={'btn ' + (attached ? 'btn-success' : '')}
                  style={{ width: '100%', padding: '8px 0', fontSize: 11, marginBottom: 12, borderColor: attached ? '#4ceb70' : 'var(--bg4)' }}
                  onClick={() => setEditAttachedHero(attached ? null : heroName)}>
                  {attached
                    ? `✅ ${heroName} attached — click to detach`
                    : `🔗 Attach ${heroName}`}
                </button>
              );
            })()}
            {/* Anti Magic Level picker — visible only when the edit
                target is an Anti Magic Spell. Stamps `antiMagicLevel`
                into `_creatureStatuses[hi-slot]`, which the server's
                puzzle loader applies as both `inst.counters.antiMagicLevel`
                AND the host Hero's `buffs.magic_immune.level` so the
                Spell-targeting filter + buff badge tooltip read the
                authored level. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Anti Magic' && editAntiMagicLevel != null && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  🛡️ Anti Magic Immunity Level
                </span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {[1, 2, 3].map(lv => {
                    const active = editAntiMagicLevel === lv;
                    return (
                      <button key={lv} className={'btn ' + (active ? 'btn-success' : '')}
                        style={{ flex: 1, padding: '10px 0', fontSize: 12, borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                        onClick={() => setEditAntiMagicLevel(lv)}>
                        Level {lv}
                        <div style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>Immune to Lv{lv} or lower Spells</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {/* Regeneration Level picker — visible only when the edit target is a Regeneration Spell. Stamps `regenerationLevel` into `_creatureStatuses[hi-slot]`,
                which the puzzle loader applies as `inst.counters.regenerationLevel`; the card then shows a "Lv N" badge and heals 60/120/180 HP per turn start. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Regeneration' && editRegenerationLevel != null && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  🌱 Regeneration Level
                </span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {[1, 2, 3].map(lv => {
                    const active = editRegenerationLevel === lv;
                    return (
                      <button key={lv} className={'btn ' + (active ? 'btn-success' : '')}
                        style={{ flex: 1, padding: '10px 0', fontSize: 12, borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                        onClick={() => setEditRegenerationLevel(lv)}>
                        Level {lv}
                        <div style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>Heals {60 * lv} HP / turn</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {editBountyMark != null && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  🎯 Bounty
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!editBountyMark}
                    onChange={(e) => setEditBountyMark(e.target.checked)} />
                  Marked by the opponent's Vena
                </label>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 4 }}>
                  "Vena, the Bounty Huntress" targets this Hero with all three of her effects. Only one Hero per side can carry the mark.
                </div>
              </div>
            )}
            {editJeGetroffen != null && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  ⏳ Damage History
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!editJeGetroffen}
                    onChange={(e) => setEditJeGetroffen(e.target.checked)} />
                  Has taken damage this game
                </label>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 4 }}>
                  "Forbidden Curse of Aging" counts as an additional Action against Heroes that have not taken any damage yet this game.
                </div>
              </div>
            )}
            {editHeldKreatur != null && (() => {
              const kreaturen = Object.values(CARDS_BY_NAME).filter(c => c && c.cardType === 'Creature')
                .sort((a, b) => (Number(a.level) || 0) - (Number(b.level) || 0) || a.name.localeCompare(b.name));
              return (
                <div style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                    🦊 Creature on this Hero
                  </span>
                  <PPSelect value={editHeldKreatur} onChange={(e) => setEditHeldKreatur(e.target.value)}
                    data-pz-held-kreatur="1"
                    style={{ display: 'block', width: '100%', marginTop: 6, fontSize: 12, padding: '4px 6px', background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 4 }}>
                    <option value="">— none —</option>
                    {kreaturen.map(c => <option key={c.name} value={c.name}>{`Lv ${c.level ?? 0} · ${c.name}`}</option>)}
                  </PPSelect>
                  <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 4 }}>
                    "Hulijing, the Foxdemon" is treated as this Creature for the rest of the turn (HP unchanged, still a Hero) and the card is deleted at the end of the turn. It is placed without its "when you play" effect.
                  </div>
                </div>
              );
            })()}
            {editCeciliaDefeated != null && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  ⚔️ Ascension
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!editCeciliaDefeated}
                    onChange={(e) => setEditCeciliaDefeated(e.target.checked)} />
                  Has been defeated at least once this game
                </label>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 4 }}>
                  Required for "Rescued Damsel Cecilia".
                </div>
              </div>
            )}
            {/* Infallible Oracle Pythia: das vorgemerkte Ziel („Death Foreseen by Pythia") — ein Held oder eine Kreatur der GEGENSEITE (von Pythias Besitzer aus). Ein Klick auf den aktiven Eintrag löscht die Wahl. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Infallible Oracle Pythia' && (() => {
              const gegner = players[editTarget.si === 0 ? 1 : 0];
              const eintraege = [];
              (gegner?.heroes || []).forEach((h, hi) => { if (h?.name) eintraege.push({ key: 'h' + hi, plan: { kind: 'hero', heroIdx: hi }, label: `Hero — ${h.name}` }); });
              (gegner?.supportZones || []).forEach((zonen, hi) => (zonen || []).forEach((karten, slot) => {
                const n = (karten || [])[0];
                const cd = n ? getCard(n) : null;
                if (cd && String(cd.cardType || '').split('/').some(t => t.trim() === 'Creature')) eintraege.push({ key: `c${hi}-${slot}`, plan: { kind: 'creature', hi, slot }, label: `Creature — ${cd.name} (${(gegner.heroes?.[hi]?.name || 'Hero ' + (hi + 1))}, zone ${slot + 1})` });
              }));
              const gleich = (a, b) => !!a && !!b && a.kind === b.kind && (a.kind === 'hero' ? a.heroIdx === b.heroIdx : (a.hi === b.hi && a.slot === b.slot));
              return (
                <div style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                    🔮 Foreseen Target (opponent's side)
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {eintraege.length === 0 && <div style={{ fontSize: 11, color: 'var(--text2)' }}>The opponent has no Heroes or Creatures yet.</div>}
                    {eintraege.map(e => {
                      const active = gleich(editPythiaPlan, e.plan);
                      return (
                        <button key={e.key}
                          className={'btn ' + (active ? 'btn-success' : '')}
                          style={{ width: '100%', padding: '8px 12px', fontSize: 12, textAlign: 'left', borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                          onClick={() => setEditPythiaPlan(active ? null : e.plan)}>
                          {active ? '✅ ' : '○ '}{e.label}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.7, marginTop: 4 }}>
                    When the third Pythia Counter is placed, the foreseen target is defeated. Pick the Counters above (2 = it falls at the start of the next own turn).
                  </div>
                </div>
              );
            })()}
            {/* Sleeping Beauty linked-hero picker — visible only when the
                edit target is a Sleeping Beauty in a support zone. The
                link is per-SLOT (left/middle/right), so a hero swapped
                into the slot mid-puzzle inherits the tether. Each slot
                button shows the current occupant (or "(Empty)"); clicking
                an active slot clears the link. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Sleeping Beauty' && (() => {
              const heroes = players[editTarget.si]?.heroes || [];
              const SLOT_LABELS = ['Left', 'Middle', 'Right'];
              return (
                <div style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                    🌹 Linked Hero Slot
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {[0, 1, 2].map(slotIdx => {
                      const heroName = heroes[slotIdx]?.name || null;
                      const active = editLinkedHeroSlot === slotIdx;
                      return (
                        <button key={slotIdx}
                          className={'btn ' + (active ? 'btn-success' : '')}
                          style={{ width: '100%', padding: '8px 12px', fontSize: 12, textAlign: 'left',
                            borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                          onClick={() => setEditLinkedHeroSlot(active ? null : slotIdx)}>
                          {active ? '✅ ' : '○ '}
                          {`Slot ${slotIdx + 1} (${SLOT_LABELS[slotIdx]}) — ${heroName || '(Empty)'}`}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.7, marginTop: 4 }}>
                    Beauty borrows the linked Hero's effect (once they've used it this turn) and deals 300 damage to whoever occupies that slot when she dies. The link follows the SLOT, not the Hero — swaps inherit it. Click an active slot to clear.
                  </div>
                </div>
              );
            })()}
            {/* Sparkfly Queen gift checklist — visible only when the
                edit target is a Sparkfly Queen. Each toggle stamps the
                corresponding gift on the Queen at puzzle-start, exactly
                as if a Hive's Crown sacrifice had granted it: BuffColumn
                icon, _inheritedEffects entry, and (for Attendant) the
                generic absolute-immunity counter all match a live game. */}
            {!isBiomancyTokenEdit && editTarget.zt === 'support' && _editCard?.name === 'Sparkfly Queen' && editSparkflyGifts && (() => {
              const GIFTS = [
                { id: 'architect', icon: '📐', label: "Architect's Gift",
                  text: 'Once per turn: draw cards until your hand size matches the opponent\'s.' },
                { id: 'attendant', icon: '🪶', label: "Attendant's Gift",
                  text: "Unaffected by your opponent's cards and effects, except damage." },
                { id: 'worker', icon: '🪲', label: "Worker's Gift",
                  text: 'Once per turn: opponent picks any non-Hero card on their side of the board → your hand.' },
              ];
              return (
                <div style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                    👑 Sacrifice Gifts
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {GIFTS.map(g => {
                      const active = !!editSparkflyGifts[g.id];
                      return (
                        <button key={g.id}
                          className={'btn ' + (active ? 'btn-success' : '')}
                          style={{ width: '100%', padding: '8px 12px', fontSize: 12, textAlign: 'left',
                            borderColor: active ? '#4ceb70' : 'var(--bg4)' }}
                          onClick={() => setEditSparkflyGifts({ ...editSparkflyGifts, [g.id]: !active })}>
                          <div style={{ fontWeight: 700 }}>{(active ? '✅ ' : '○ ') + g.icon + ' ' + g.label}</div>
                          <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.85, marginTop: 2 }}>{g.text}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.7, marginTop: 4 }}>
                    Pick any combination — Hive's Crown normally grants exactly one gift per Queen, but the puzzle author can stack all three.
                  </div>
                </div>
              );
            })()}
            {/* Equip-Artifact edit targets restrict the buff picker to
                the Anti-Magic-Enchantment buff and hide all Status Effects.
                Attachment-Spell edit targets hide BOTH sections entirely
                (Attachments don't carry status/buff state of their own).
                Biomancy Token edit targets hide both sections entirely. */}
            {/* ── Status Effects ── (hidden for Equip Artifacts, Attachment Spells & Biomancy Tokens) */}
            {!isBiomancyTokenEdit && !(editTarget.zt === 'support' && (() => {
              const p = players[editTarget.si];
              const cards = p.supportZones[editTarget.hi]?.[editTarget.slot] || [];
              const c = cards.length ? getCard(cards[0]) : null;
              if (!c) return false;
              const sub = pzSubtypeImBrett(c);
              const isEquip = c.cardType === 'Artifact' && sub === 'equipment';
              const isAttachment = c.cardType === 'Spell' && sub === 'attachment';
              // v770: Eine ABILITY in einer Support Zone (Xal) ist eine
              // Ability, keine Creature — sie traegt weder Statuseffekte
              // noch Buffs (Als Befund 5.9.).
              const isAbility = c.cardType === 'Ability';
              if (!(isEquip || isAttachment || isAbility)) return false;
              // v887: … ES SEI DENN, fuer genau diese Karte gibt es
              // einen eigenen Schalter (Summoning Instructions: X).
              // Dann wird der Abschnitt gezeigt, aber nur mit den
              // passenden Eintraegen — der Filter unten sortiert die
              // allgemeinen Statuseffekte ohnehin aus.
              return !STATUS_LIST.some(st => st.scope && st.scope !== 'creature'
                && st.scope !== 'hero' && st.scope !== 'oppHero'
                && statusScopePasst(st, editTarget));
            })()) && (
            <div style={{ marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Status Effects</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {STATUS_LIST.filter(st => statusScopePasst(st, editTarget)).map(st => {
                  const active = st.alwaysOn ? true : !!editStatuses[st.key];
                  // Cursor-anchored hover tooltip — describes what the
                  // status does in-game so the puzzle author doesn't
                  // have to remember every status key. onMouseMove
                  // re-fires the tooltip-position event so the box
                  // tracks the cursor; onMouseLeave clears.
                  const tipHandlers = st.tooltip ? {
                    onMouseEnter: (e) => window.showCursorTooltip?.(e, st.tooltip),
                    onMouseMove:  (e) => window.showCursorTooltip?.(e, st.tooltip),
                    onMouseLeave: () => window.hideGameTooltip?.(),
                  } : {};
                  return (
                    <div key={st.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button className="btn" style={{
                        padding: '3px 8px', fontSize: 10,
                        borderColor: active ? st.color : 'var(--bg4)',
                        color: active ? st.color : 'var(--text2)',
                        background: active ? st.color + '18' : 'transparent',
                      }} {...tipHandlers} onClick={st.alwaysOn ? undefined : () => setEditStatuses(prev => {
                        const next = { ...prev };
                        if (st.stacks) { next[st.key] = active ? undefined : { stacks: st.stackMin || 1 }; }
                        else { next[st.key] = active ? undefined : true; }
                        if (!next[st.key]) delete next[st.key];
                        if (next[st.key] && st.schliesstAus) for (const k of st.schliesstAus) delete next[k];   // gegenseitig ausschliessend (Jack)
                        return next;
                      })}>
                        {st.label}
                      </button>
                      {st.stacks && active && (
                        <input className="input" type="number" min={st.stackMin || 1} max={st.stackMax || undefined}
                          value={editStatuses[st.key]?.stacks || st.stackMin || 1}
                          style={{ width: 40, padding: '2px 4px', fontSize: 10, textAlign: 'center' }}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditStatuses(prev => {
                            // v886: `stackMin`/`stackMax` klemmen den Wert — X von
                            // Summoning Instructions ist auf 1..3 festgelegt.
                            const roh = parseInt(e.target.value) || (st.stackMin || 1);
                            const wert = Math.min(st.stackMax || 99, Math.max(st.stackMin || 1, roh));
                            return { ...prev, [st.key]: { stacks: wert } };
                          })} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            )}
            {/* ── Buffs ── (hidden for Biomancy Tokens & Attachment Spells) */}
            {!isBiomancyTokenEdit && !(editTarget.zt === 'support' && (() => {
              const p = players[editTarget.si];
              const cards = p.supportZones[editTarget.hi]?.[editTarget.slot] || [];
              const c = cards.length ? getCard(cards[0]) : null;
              // v770: Abilities in Support Zones (Xal) tragen ebenfalls
              // keine Buffs.
              if (c && c.cardType === 'Ability') return true;
              return c && c.cardType === 'Spell' && pzSubtypeImBrett(c) === 'attachment';
            })()) && (
            <div style={{ marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Buffs</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {BUFF_LIST.filter(bf => {
                  // Determine zone type for scope filtering.
                  const isEquipEdit = editTarget.zt === 'support' && (() => {
                    const p = players[editTarget.si];
                    const cards = p.supportZones[editTarget.hi]?.[editTarget.slot] || [];
                    const c = cards.length ? getCard(cards[0]) : null;
                    return c && c.cardType === 'Artifact' && (c.subtype || '').toLowerCase() === 'equipment';
                  })();
                  // Equip Artifacts: ONLY the equip-scoped buff (AME) is offered.
                  if (isEquipEdit) return bf.scope === 'equip';
                  // Everything else: hide equip-scoped buffs and apply normal scoping.
                  if (bf.scope === 'equip') return false;
                  if (!bf.scope) return true;
                  if (bf.scope === 'hero') return editTarget.zt === 'hero';   // v1364
                  if (bf.scope === 'oppHero') return editTarget.zt === 'hero' && editTarget.si === 1;
                  if (bf.scope === 'undeadGuardianAngel') return editTarget.zt === 'support' && (players[editTarget.si]?.supportZones?.[editTarget.hi]?.[editTarget.slot] || [])[0] === 'Undead Guardian Angel';
                  // v849-Nachtrag: kreaturgebundene Buffs (Guarding) nur
                  // anbieten, wenn in dieser Zone wirklich eine Creature
                  // liegt — dieselbe Pruefung wie bei den Statuseffekten.
                  if (bf.scope === 'creature') {
                    if (editTarget.zt !== 'support') return false;
                    const pc = players[editTarget.si];
                    const cc = pc.supportZones[editTarget.hi]?.[editTarget.slot] || [];
                    const cr = cc.length ? getCard(cc[0]) : null;
                    return !!cr && (cr.cardType === 'Creature' || cr.cardType === 'Creature/Token');
                  }
                  return true;
                }).map(bf => {
                  const active = bf.alsStatus ? !!editStatuses[bf.key] : !!editBuffs[bf.key];
                  // Same cursor-anchored hover tooltip as the status
                  // toggles above — explains what each buff actually
                  // does so the author doesn't have to remember.
                  const tipHandlers = bf.tooltip ? {
                    onMouseEnter: (e) => window.showCursorTooltip?.(e, bf.tooltip),
                    onMouseMove:  (e) => window.showCursorTooltip?.(e, bf.tooltip),
                    onMouseLeave: () => window.hideGameTooltip?.(),
                  } : {};
                  return (
                    <button key={bf.key} className="btn" style={{
                      padding: '3px 8px', fontSize: 10,
                      borderColor: active ? bf.color : 'var(--bg4)',
                      color: active ? bf.color : 'var(--text2)',
                      background: active ? bf.color + '18' : 'transparent',
                    }} {...tipHandlers} onClick={() => (bf.alsStatus ? setEditStatuses : setEditBuffs)(prev => {
                      // v1364: `alsStatus` schaltet den Status (Butterfly Cloud).
                      const next = { ...prev };
                      if (active) delete next[bf.key]; else next[bf.key] = true;
                      return next;
                    })}>
                      {bf.label}
                    </button>
                  );
                })}
              </div>
            </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success" style={{ flex: 1, padding: '8px 0' }} onClick={saveStats}>SAVE</button>
              <button className="btn" style={{ flex: 1, padding: '8px 0' }} onClick={() => setEditTarget(null)}>CANCEL</button>
            </div>
          </div>
          {skinHeld && (
            <button type="button" className="pz-edit-karte" disabled={!skinOpts.length} onClick={() => { klick(); setSkinWahl(true); }}>
              <img src={skinBild(editSkin)} draggable={false} alt={editSkin || skinHeld} />
              {skinOpts.length > 0 && <span className="pz-edit-karte-hinweis">Select skin</span>}
            </button>
          )}
        </div>
        {skinWahl && skinOpts.length > 0 && (
          <div className="modal-overlay" style={{ zIndex: 10087 }} onClick={() => setSkinWahl(false)}>{/* über dem Bearbeiten-Fenster (10085, style.css `.pz-layout`) */}
            <div className="skin-gallery-panel animate-in" onClick={e => e.stopPropagation()}>
              <div className="orbit-font" style={{ fontSize: 14, color: 'var(--accent)', marginBottom: 12 }}>
                🎨 Select Skin — {skinHeld}
              </div>
              <div className="skin-gallery-grid">
                {['', ...skinOpts].map(sk => (
                  <div key={sk || 'original'} className={'skin-gallery-item' + (editSkin === sk ? ' skin-selected' : '')}
                    onClick={() => { klick(); setEditSkin(sk); setSkinWahl(false); }}>
                    <img src={skinBild(sk)} draggable={false} />
                    <div className="skin-gallery-label">{sk || 'Original'}</div>
                  </div>
                ))}
              </div>
              <button className="btn" style={{ marginTop: 12, padding: '6px 20px', fontSize: 11 }} onClick={() => setSkinWahl(false)}>Close</button>
            </div>
          </div>
        )}
        </>);
      })()}
      {pyramidEdit && (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setPyramidEdit(null); }}>
          <div className="modal" style={{ maxWidth: 360, padding: 20 }}>
            <h3 className="orbit-font" style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 14 }}>
              EDIT PYRAMID OF SCHEMERS ({pyramidEdit.si === 0 ? 'YOU' : 'OPPONENT'})
            </h3>
            <div style={{ marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                🪙 Gold spent
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <button className="btn" style={{ padding: '6px 12px', fontSize: 12, minWidth: 36 }}
                  disabled={pyramidEdit.wert <= 0}
                  onClick={() => setPyramidEdit(d => ({ ...d, wert: Math.max(0, d.wert - 1) }))}>−</button>
                <input className="input" type="number" min={0} max={9999} autoFocus
                  value={pyramidEdit.wert}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setPyramidEdit(d => ({ ...d, wert: Number.isFinite(n) ? Math.max(0, Math.min(9999, n)) : 0 }));
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && speicherePyramid()}
                  style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#fad54a' }} />
                <button className="btn" style={{ padding: '6px 12px', fontSize: 12, minWidth: 36 }}
                  disabled={pyramidEdit.wert >= 9999}
                  onClick={() => setPyramidEdit(d => ({ ...d, wert: Math.min(9999, d.wert + 1) }))}>+</button>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.7, marginTop: 4 }}>
                The Gold the owner spent on this Pyramid. The opponent can pay the same amount to send it to the discard pile.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success" style={{ flex: 1, padding: '8px 0' }} onClick={speicherePyramid}>SAVE</button>
              <button className="btn" style={{ flex: 1, padding: '8px 0' }} onClick={() => setPyramidEdit(null)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}
      {doomEdit && (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setDoomEdit(null); }}>
          <div className="modal" style={{ maxWidth: 360, padding: 20 }}>
            <h3 className="orbit-font" style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 14 }}>
              EDIT DOOM CLOCK ({doomEdit.si === 0 ? 'YOU' : 'OPPONENT'})
            </h3>
            <div style={{ marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>
                ☠️ Doom Counters
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <button className="btn" style={{ padding: '6px 12px', fontSize: 12, minWidth: 36 }}
                  disabled={doomEdit.wert <= 0}
                  onClick={() => setDoomEdit(d => ({ ...d, wert: Math.max(0, d.wert - 1) }))}>−</button>
                <input className="input" type="number" min={0} max={19} autoFocus
                  value={doomEdit.wert}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setDoomEdit(d => ({ ...d, wert: Number.isFinite(n) ? Math.max(0, Math.min(19, n)) : 0 }));
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && speichereDoom()}
                  style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#ec7f79' }} />
                <button className="btn" style={{ padding: '6px 12px', fontSize: 12, minWidth: 36 }}
                  disabled={doomEdit.wert >= 19}
                  onClick={() => setDoomEdit(d => ({ ...d, wert: Math.min(19, d.wert + 1) }))}>+</button>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text2)', opacity: 0.7, marginTop: 4 }}>
                The puzzle starts with this many Doom Counters on this clock (max 19 — the 20th loses the game).
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success" style={{ flex: 1, padding: '8px 0' }} onClick={speichereDoom}>SAVE</button>
              <button className="btn" style={{ flex: 1, padding: '8px 0' }} onClick={() => setDoomEdit(null)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}
      <GameTooltip />

      {/* ── Remove card popup (fixed, above everything) ── */}
      {mobileSelected && removePopupPos && (
        <div className="pz-remove-popup" style={{
          position: 'fixed',
          left: removePopupPos.left,
          top: removePopupPos.top,
          transform: removePopupPos.isOpp ? 'translateX(-50%)' : 'translate(-50%, -100%)',
          zIndex: 999999,
        }} onClick={() => {
          if (mobileSelected.handSource === 'oppHand') removeFromOppHand(mobileSelected.handIdx);
          else removeFromHand(mobileSelected.handIdx);
          if (window.playSFX) window.playSFX('discard');
          setMobileSelected(null);
        }}>✕ Remove</div>
      )}
      {/* ── Stufe der gewählten Handkarte (23.10., Al): Linksklick wählt die Karte, und hat sie ein Level, erscheint hier die Stufenwahl. */}
      {mobileSelected && removePopupPos && (mobileSelected.handSource === 'hand' || mobileSelected.handSource === 'oppHand') && (() => {
        const kc = getCard(mobileSelected.cardName);
        if (!kc || kc.level == null) return null;
        const istOpp = mobileSelected.handSource === 'oppHand';
        const idx = mobileSelected.handIdx;
        const lvListe = istOpp ? oppHandLv : handLv;
        const gesetzt = Number.isInteger(lvListe[idx]);
        const aktuell = gesetzt ? lvListe[idx] : kc.level;
        return (
          <div className="pz-lv-pop" data-pz-lv-pop style={{
            position: 'fixed',
            left: removePopupPos.left,
            top: removePopupPos.top,
            transform: istOpp ? 'translate(-50%, 28px)' : 'translate(-50%, calc(-100% - 28px))',
            zIndex: 999999,
          }} onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
            <button className="pz-lv-btn" data-pz-lv="down" onClick={() => setzeLv(istOpp, idx, aktuell - 1, kc.level)}>-</button>
            <span className={'pz-lv-wert' + (gesetzt ? (aktuell < kc.level ? ' pz-lv-tiefer' : ' pz-lv-hoeher') : '')} data-pz-lv="wert">Lv {aktuell}</span>
            <button className="pz-lv-btn" data-pz-lv="up" onClick={() => setzeLv(istOpp, idx, aktuell + 1, kc.level)}>+</button>
            <button className="pz-lv-reset" data-pz-lv="reset" disabled={!gesetzt} onClick={() => setzeLv(istOpp, idx, null, kc.level)}>RESET ({kc.level})</button>
          </div>
        );
      })()}
    </div>
  );
}

window.PuzzleCreator = PuzzleCreator;
