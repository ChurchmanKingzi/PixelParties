'use strict';
// ═══════════════════════════════════════════════════════════════════
//  TIERED SPELLS: Boni direkt im Kartentext (Spielgestalter 30.12.2026) — erhöhte/neue Werte in GRÜN, auf ALLEN Kopien beider
//  Spieler und überall (Hand, Brett, Ablage, Deck, Galerien, Großansicht, Tooltip).
//
//  Grün markiert wird mit `{+ … +}`: der Kartenmaler (card-render.js) und die Tooltips (app-shared.jsx) färben diese Stellen.
//  `n` = wie oft der Bonus gewährt wurde (`gs.tierBoni`, Schlüssel unten). Der Stand kommt mit jedem Spielzustand
//  (`window.ppSetTierBoni`); der Bild-Zwischenspeicher (card-image-shim.js) hängt ihn an die Karten-ID (`|b=n`), so dass
//  jede Stufe ein eigenes Bild bekommt und sich beim Wechsel alle sichtbaren Kopien neu zeichnen.
//
//  Die Ersetzungen hängen am Wortlaut in cards.json / de-cards.json — test/tiered-spells.test.js prüft, dass jede greift.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const vorEinfuegen = (t, anker, satz) => (t.includes(anker) ? t.replace(anker, `{+${satz}+} ${anker}`) : t);
  const nachAnhaengen = (t, anker, satz) => (t.includes(anker) ? t.replace(anker, `${anker} {+${satz}+}`) : t);
  const stapel = (n, de) => (de ? (n === 1 ? '1 Stapel Gift' : `${n} Stapel Gift`) : (n === 1 ? '1 Stack of Poison' : `${n} Stacks of Poison`));

  // Kartenname → { key, en(t, n), de(t, n) }
  const KARTEN = {
    'Tier 2 - Flare': { key: 'flare',
      en: (t, n) => t.replace('deal 80 damage to them', `deal 80 damage to them {+(${80 + 30 * n} to targets your opponent controls)+}`),
      de: (t, n) => t.replace('füge ihnen 80 Schaden zu', `füge ihnen 80 Schaden zu {+(${80 + 30 * n} bei Zielen, die dein Gegner kontrolliert)+}`) },
    'Tier 3 - Inferno': { key: 'inferno',
      en: (t, n) => t.replace('Deal 150 damage', `Deal {+${150 + 50 * n}+} damage`),
      de: (t, n) => t.replace('Füge 150 Schaden zu', `Füge {+${150 + 50 * n}+} Schaden zu`) },
    'Tier 2 - Healing Touch': { key: 'touch',
      en: (t, n) => nachAnhaengen(t, 'Your opponent may then do the same.', `Each Hero it removed at least 1 negative status effect from is also healed for ${80 * n} HP.`),
      de: (t, n) => nachAnhaengen(t, 'Danach darf dein Gegner dasselbe tun.', `Jeder Held, von dem sie mindestens 1 negativen Statuseffekt entfernt, wird außerdem um ${80 * n} LP geheilt.`) },
    'Tier 3 - Revivification': { key: 'reviv',
      en: (t, n) => t.replace('revived with 150 current and max HP', `revived with {+${150 + 40 * n}+} current and max HP`),
      de: (t, n) => t.replace('mit 150 aktuellen und maximalen LP', `mit {+${150 + 40 * n}+} aktuellen und maximalen LP`) },
    'Tier 2 - Sickness': { key: 'sickness',
      en: (t, n) => t.replace('discard 1 card from their hand', `discard {+${1 + n} cards+} from their hand`),
      de: (t, n) => t.replace('muss 1 Karte aus seiner Hand abwerfen', `muss {+${1 + n} Karten+} aus seiner Hand abwerfen`) },
    'Tier 3 - Plague': { key: 'plague',
      en: (t, n) => vorEinfuegen(t, 'All targets your opponent controls take damage', `First, apply ${stapel(n)} to all targets your opponent controls.`),
      de: (t, n) => vorEinfuegen(t, 'Alle Ziele, die dein Gegner kontrolliert, erleiden', `Zuerst erhält jedes Ziel, das dein Gegner kontrolliert, ${stapel(n, true)}.`) },
  };
  // Bild-Dateinamen verlieren Satzzeichen („Tier 2 Flare") — Zuordnung dafür
  const gestrippt = (s) => String(s || '').replace(/[^a-zA-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const NACH_DATEI = {};
  for (const name of Object.keys(KARTEN)) NACH_DATEI[gestrippt(name)] = name;

  let boni = {};
  const zahl = (name) => (KARTEN[name] ? (boni[KARTEN[name].key] || 0) : 0);

  /** Effekttext mit grün markierten Boni. `n` fehlt = aktueller Stand; `de` fehlt = Sprache der Seite. */
  function tierText(name, text, n, de) {
    const k = KARTEN[name];
    const stufe = n == null ? zahl(name) : n;
    if (!k || !(stufe > 0) || !text) return text;
    const deutsch = de != null ? de : !!(root.PP_I18N && root.PP_I18N.get && root.PP_I18N.get() === 'de');
    return deutsch ? k.de(text, stufe) : k.en(text, stufe);
  }

  /** Neuer Stand aus dem Spielzustand (`null` = kein Spiel). Zeichnet bei Änderung alle sichtbaren Kopien neu. */
  function setzeBoni(neu) {
    const n = neu || {};
    const alt = JSON.stringify(boni);
    boni = { ...n };
    if (alt === JSON.stringify(boni)) return;
    if (root.CardImageShim && root.CardImageShim.refreshTier) root.CardImageShim.refreshTier();
  }

  const api = { tierText, setzeBoni, zahl, dateiZahl: (stem) => zahl(NACH_DATEI[gestrippt(stem)]), KARTEN: Object.keys(KARTEN) };
  root.ppTierText = tierText;
  root.ppSetTierBoni = setzeBoni;
  root.PPTier = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
