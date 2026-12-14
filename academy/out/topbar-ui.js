// Kopfleiste in Pixelart: links Schilder für Tag, Uhrzeit, Münzen und Ort, rechts Knöpfe mit kleinen Pixel-Symbolen.
// Läuft als letztes Oberflächen-Skript (nach calendar-ui.js und im Spiel nach game-bridge.js). Andere Skripte setzen die
// Beschriftung ihrer Knöpfe weiter per textContent; ein MutationObserver hängt danach Symbol und Beschriftung neu ein.
// Symbole: Zeichenraster (ein Zeichen = ein Pixel, doppelt vergrößert), Farben aus den Oberflächen-Variablen, die Münze in
// genau den fünf festen Gold-Farben des Spielgestalters (data/palette-fest.json).
(function () {
  'use strict';
  const top = document.getElementById('top'); if (!top) return;
  const COL = { K: 'var(--bg)', W: 'var(--text)', G: 'var(--gold)', C: 'var(--cyan)', R: 'var(--red)', D: 'var(--dim)', E: 'var(--edge)', N: 'var(--green)',
    1: '#fad54a', 2: '#f29a3e', 3: '#ee6428', 4: '#b62600', 5: '#f7f7ad' };
  const ICONS = {
    me: ['...KKKK...', '..KWWWWK..', '..KWWWWK..', '..KWWWWK..', '...KWWK...', '..KRRRRK..', '.KRRRRRRK.', '.KRRRRRRK.', '.KRRRRRRK.', '.KKKKKKKK.'],
    people: ['.KKK...KKK.', 'KWWWK.KDDDK', 'KWWWK.KDDDK', '.KWK...KDK.', 'KCCCK.KEEEK', 'KCCCCKEEEEK', 'KCCCCKEEEEK', 'KKKKKKKKKKK'],
    cards: ['...KKKKKK', '...KGGGGK', 'KKKKKKGGK', 'KWWWWKGGK', 'KWCCWKGGK', 'KWCCWKGGK', 'KWWWWKKKK', 'KWWWWK...', 'KKKKKK...'],
    map: ['KKKKKKKKKK', 'KCCWWWCCCK', 'KCWWGWWCCK', 'KCCWWGWWCK', 'KCCCWWGWWK', 'KCCCCWWGWK', 'KCCCCCWWGK', 'KKKKKKKKKK'],
    cal: ['.K..K..K..', 'KKKKKKKKKK', 'KRRRRRRRRK', 'KKKKKKKKKK', 'KWWKWWKWWK', 'KWWKWWKGGK', 'KKKKKKKKKK', 'KWWKWWKWWK', 'KKKKKKKKKK'],
    time: ['KKKKKKKK', 'KGGGGGGK', '.KWWWWK.', '..KWWK..', '...KK...', '..KWGK..', '.KWGGGK.', 'KGGGGGGK', 'KKKKKKKK'],
    log: ['.KKKKKKK.', 'KWWWWWWWK', 'KWDDDDDWK', 'KWWWWWWWK', 'KWDDDDWWK', 'KWWWWWWWK', 'KWDDDDDWK', 'KWWWWWWWK', '.KKKKKKK.'],
    note: ['....KK....', '....KGK...', '....KGGK..', '....KGKGK.', '....KGK.K.', '....KGK...', '.KKKKGK...', 'KGGGGGK...', 'KGGGGK....', '.KKKK.....'],
    mute: ['....KK.....', '....KDK....', '....KDDK...', '....KDKDK..', '....KDK.KR.R', '....KDK...R.', '.KKKKDK..R.R', 'KDDDDDK.....', 'KDDDDK......', '.KKKK.......'],
    save: ['KKKKKKKKK', 'KCWWWWWCK', 'KCWWWWWCK', 'KCCCCCCCK', 'KCKKKKKCK', 'KCKDDWKCK', 'KCKDDWKCK', 'KKKKKKKKK'],
    reset: ['..KKKKK...', '.KRRRRRK..', 'KRKK..KRK.', 'KRK....KK.', 'KRK...KKKK', 'KRK...KRRK', 'KRKK...KRK', '.KRRRRRRK.', '..KKKKKK..'],
    leave: ['KKKKKKK..', 'KEEEEEK..', 'KEEEEEK.K', 'KEEEGEKKK', 'KEEEEEK.K', 'KEEEEEK..', 'KKKKKKK..'],
    flag: ['KKKKKK..', 'KRRRRRK.', 'KRRRRRK.', 'KKKKKK..', 'K.......', 'K.......', 'K.......'],
    coin: ['...4444...', '.44111144.', '.41551124.', '4155111234', '4151112234', '4111122234', '4111222334', '.41223334.', '.44333344.', '...4444...'],
    clock: ['..KKKK..', '.KWWWWK.', 'KWWKWWWK', 'KWWKWWWK', 'KWWKKKWK', 'KWWWWWWK', '.KWWWWK.', '..KKKK..'],
    pin: ['.KKKK.', 'KCCCCK', 'KCKKCK', 'KCCCCK', '.KCCK.', '..KK..'],
    sun: ['....K....', '.K..G..K.', '..KGGGK..', '.KGGGGGK.', 'KGGGWGGGK', '.KGGGGGK.', '..KGGGK..', '.K..G..K.', '....K....'],
    day: ['.K....K.', 'KKKKKKKK', 'KRRRRRRK', 'KKKKKKKK', 'KWWWKWWK', 'KWWKKWWK', 'KWWWKWWK', 'KWWWKWWK', 'KWWKKKWK', 'KKKKKKKK'],
    // Wetter (weather.js: STORY.weather.hud): Mond, Wolke, Regen, Gewitter, Nebel, Schnee und Hagel (übernatürlich)
    w_moon: ['...KKK...', '..KGGK...', '.KGGK....', 'KGGK.....', 'KGGK.....', 'KGGGK..K.', '.KGGGKKGK', '..KGGGGK.', '...KKKK..'],
    w_cloud: ['....KKK....', '...KWWWK...', '.KKWWWWWKK.', 'KWWWWWWWWWK', 'KWWWWWWWWDK', 'KDWWWWWWDDK', '.KKKKKKKKK.'],
    w_rain: ['....KKK....', '...KWWWK...', '.KKWWWWWKK.', 'KWWWWWWWWWK', 'KDWWWWWWDDK', '.KKKKKKKKK.', '..C..C..C..', '.C..C..C...', '...........', '..C..C..C..'],
    w_storm: ['....KKK....', '...KDDDK...', '.KKDDDDDKK.', 'KDDDDDDDDDK', 'KDDDDDDDDDK', '.KKKGGKKKK.', '...GG......', '..GGGG.....', '....GG.....', '....G......'],
    w_fog: ['.WWWWWWW...', '...........', '...WWWWWWWW', '...........', 'WWWWWWW....', '...........', '..DDDDDDDD.'],
    w_snow: ['....KKK....', '...KWWWK...', '.KKWWWWWKK.', 'KWWWWWWWWWK', 'KDWWWWWWDDK', '.KKKKKKKKK.', '..W...W....', '.WWW.WWW.W.', '..W...W.WWW', '....W....W.', '...WWW.....', '....W......'],
    w_hail: ['....KKK....', '...KDDDK...', '.KKDDDDDKK.', 'KDDDDDDDDDK', 'KDDDDDDDDDK', '.KKKKKKKKK.', '.WW..WW..WW', '.WD..WD..WD', '...WW..WW..', '...WD..WD..'],
  };
  function svg(name, px) {
    const rows = ICONS[name]; if (!rows) return '';
    const w = Math.max(...rows.map(r => r.length)), h = rows.length, s = px || 2; let r = '';
    rows.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x]; if (c === '.' || !COL[c]) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" style="fill:' + COL[c] + '"/>'; x += n; } });
    return '<svg class="ppx" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * s + '" height="' + h * s + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  const FOR = { bMe: 'me', bPeople: 'people', bDeck: 'cards', bMap: 'map', bCal: 'cal', bTime: 'time', bLog: 'log', bDebug: 'flag', bSave: 'save', bReset: 'reset', bLeave: 'leave' };

  const st = document.createElement('style');
  st.textContent = [
    '#app{container-type:inline-size}',
    '#top{gap:8px;padding:0 8px;background:var(--panel);box-shadow:inset 0 2px 0 0 var(--panel2),inset 0 -2px 0 0 var(--bg),0 2px 0 0 var(--gold),0 4px 0 0 #000}',
    '#top .grp{gap:6px;padding-left:10px;margin-left:0;box-shadow:-2px 0 0 0 var(--bg),-4px 0 0 0 var(--edge)}',
    '#top .sm{display:flex;align-items:center;gap:6px;height:30px;padding:0 9px 0 7px;border:0;background:var(--panel2);color:var(--text);font-family:var(--title);font-size:13px;line-height:1;',
    '  box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px #000}',
    '#top .sm:hover,#top .sm:focus-visible{color:var(--gold);box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px var(--gold)}',
    '#top .sm:active{transform:translateY(2px);box-shadow:inset 2px 2px 0 0 var(--bg),inset -2px -2px 0 0 var(--edge),0 0 0 2px #000}',
    '#top .sm .ppx{display:block;flex:0 0 auto;image-rendering:pixelated}',
    '#top #bReset{color:var(--red)} #top #bReset:hover{color:var(--gold)}',
    '#clock{display:flex;gap:10px;align-items:center;background:none;box-shadow:none;padding:0 2px;overflow:visible;flex:0 0 auto}',
    '.ppHud{display:flex;align-items:center;gap:6px;height:28px;padding:0 9px 0 7px;background:var(--bg);box-shadow:0 0 0 2px var(--edge),0 0 0 4px #000;font-family:var(--title);font-size:15px;white-space:nowrap;color:var(--text)}',
    '.ppHud b{font-weight:400;color:var(--gold)} .ppHud .ppx{display:block;image-rendering:pixelated}',
    '.ppHud.coin{color:#fad54a}',
    // Ortsname nicht mehr in der Leiste (überlappte je nach Länge die Münzen), sondern als Schild links unter der Kopfzeile
    '#where{position:absolute;left:10px;top:calc(var(--topH) + 14px);z-index:31;display:flex;align-items:center;gap:6px;height:28px;max-width:46%;padding:0 10px 0 6px;margin:0;color:var(--cyan);font-size:15px;background:var(--bg);box-shadow:0 0 0 2px var(--edge),0 0 0 4px #000;pointer-events:none}',
    '#bglabel{display:none}',
    '#where .ppx{flex:0 0 auto;display:block}',
    '#where span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
    '@container (max-width: 1400px){#top .sm .lb{display:none} #top .sm{padding:0 7px}}',
    '@container (max-width: 820px){.ppHud.day .wd{display:none} .ppHud.wx .wl{display:none} #where{font-size:13px;height:24px} #top{gap:5px;padding:0 6px} #top .grp{gap:4px;padding-left:7px} #top .sm{padding:0 3px;gap:0} #top .grp{gap:3px;padding-left:6px} #clock{gap:7px} .ppHud.coin .u{display:none} .ppHud{padding:0 6px;gap:4px;font-size:14px} .ppHud .ppx{display:none} .ppHud.coin .ppx{display:block}}',
  ].join('\n');
  document.head.append(st);
  // Ortsname aus der Leiste nach #app (die Leiste schneidet mit overflow:hidden alles darunter ab)
  try { const w = document.getElementById('where'), app = document.getElementById('app'); if (w && app && w.parentNode !== app) app.append(w); } catch (e) {}

  // Knöpfe: Symbol + Beschriftung (der Ton-Knopf zeigt seinen Zustand am Symbol)
  function deco(b) {
    if (!b || !b.classList.contains('sm') || b.querySelector(':scope > .ppx')) return;
    const raw = (b.textContent || '').trim(); let key = FOR[b.id], label = raw;
    if (b.id === 'bSnd') { const off = /off/i.test(raw); key = off ? 'mute' : 'note'; label = off ? 'Sound off' : 'Sound'; }
    if (!b.title) b.title = label;
    b.innerHTML = (key ? svg(key) : '') + '<span class="lb"></span>'; b.querySelector('.lb').textContent = label;
  }
  const decoAll = () => top.querySelectorAll('button.sm').forEach(deco);
  new MutationObserver(decoAll).observe(top, { childList: true, subtree: true, characterData: true });
  decoAll();

  window.ppSvg = svg;   // Pixel-Symbole auch für Einblendungen (z. B. Münze bei „+5“)
  // Schilder links: Tag, Uhrzeit, Münzen; daneben der Ort mit Stecknadel
  const WD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const esc2 = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const baseTop = window.renderTop;
  window.renderTop = function () {
    const r = baseTop.apply(this, arguments);
    try {
      if (S) {
        let wx = ''; try { const h = STORY.weather && STORY.weather.hud(S); if (h) wx = '<div class="ppHud wx" title="' + esc2(h.title) + '">' + svg(h.icon) + '<span class="wl">' + esc2(h.label) + '</span></div>'; } catch (e) {}
        $('clock').innerHTML = '<div class="ppHud day" title="Day of term">' + svg('day') + '<span>DAY <b>' + S.day + '</b><span class="wd"> · ' + WD[(S.day - 1) % 7] + '</span></span></div>' + wx
          + '<div class="ppHud" title="Time">' + svg('clock') + '<span>' + esc2(cmpFmtTime(S.minutes)) + '</span></div>'
          + '<div class="ppHud coin" title="Smug Coins">' + svg('coin') + '<span>' + S.coins + '<span class="u"> SC</span></span></div>';
        const w = $('where'), txt = w.textContent;
        w.innerHTML = svg('pin') + '<span></span>'; w.querySelector('span').textContent = txt; w.title = txt;
      }
    } catch (e) {}
    return r;
  };
  try { if (S) window.renderTop(); } catch (e) {}

  // Klick-Sound für JEDEN Knopf (Menüs, Panels, Speichern/Laden, Deck-Editor …): Wer keinen eigenen Sound spielt, bekommt einen.
  // Schließen/Zurück/Abbrechen klingen wie „cancel“, gesperrte Knöpfe nach „error“. Eigene Sounds (z. B. ui_prompt_open) gehen vor.
  let lastSfx = 0, lastReal = 0;
  const wrapSfx = () => { const orig = window.sfx; if (!orig || orig.__ppWrapped) return; const w = function (n) { lastSfx = performance.now(); if (!/^ui_/.test(String(n || ''))) lastReal = lastSfx; return orig.apply(this, arguments); }; w.__ppWrapped = true; window.sfx = w; };
  wrapSfx(); setTimeout(wrapSfx, 0);
  // Zeitpunkt des letzten Klangs außer Bedien-Klicks (ui_*): foundToasts spielt beim Münzen-Ausgeben nur dann einen Klang, wenn kein
  // eigener (z. B. Kauf im Laden) gerade klingt; der Klick beim Weiterblättern zählt nicht
  window.ppLastSfx = () => lastReal;
  const CANCEL = /^\s*(✕|×|x|close|back|cancel|leave|no|not now|◀\s*back|◀\s*all people|done)\b/i;
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button, [role="button"]'); if (!b) return;
    const t0 = performance.now();
    setTimeout(() => {
      if (lastSfx >= t0 - 5) return;                                   // der Knopf hat selbst einen Sound gespielt
      try { unlockAudio(); } catch (err) {}
      const txt = (b.getAttribute('aria-label') || b.title || b.textContent || '').trim();
      window.sfx(b.disabled ? 'ui_error' : (CANCEL.test(txt) || /close|back/i.test(b.id || '') ? 'ui_cancel' : 'ui_click'), .32);
    }, 0);
  }, true);
  // gesperrte Knöpfe bekommen kein click-Ereignis: darum über pointerdown
  document.addEventListener('pointerdown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button'); if (!b || !b.disabled) return;
    try { window.sfx('ui_error', .25); } catch (err) {}
  }, true);
  window.ppPixelIcon = svg;
})();
