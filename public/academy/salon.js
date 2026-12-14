// Friseursalon (Spielgestalter 7.12.2026): „In der Stadt brauchen wir einen Friseursalon für das neue Hairstyle-System. Hier kann man
// gegen SC seine Frisur ändern, Form und Farbe.“ Ort: Sal's Barbershop (Kartenort w_barbershop, Innenraum town_north__4); der
// Frisierstuhl i_salon_chair (Raum-Spot salon_chair in world.json) ist die anklickbare Stelle (window.ppSpotProviders wie die Ladentheken in cards-ui.js).
// Läuft nach clothes.js (nutzt PPClothes: frame mit Vorschau-Haarfarbe, give, wear, dye, hairColors, onLoaded) und _tail.html
// (S, $, esc, sfx, mutate, addTime, refresh, hasPending, conversation, showPanel, CMAP).
// Fenster: links die drehbare Figur mit der AUSGEWÄHLTEN Frisur und Farbe (vor dem Bezahlen, der Spielstand bleibt unberührt),
//   rechts die Preistafel: CUT (alle Frisuren aus dem Katalog), COLOR (Standardfarben, Farbrad aus Palettenfarben mit
//   Helligkeitsstufen, Natural), unten die Rechnung mit „Pay N SC“. Bezahlt wird wie in den Läden (mutate → Guthaben, Speichern,
//   Kopfleiste; Klang shop_purchase). Eine einmal bezahlte Frisur bleibt im Besitz (S.clothes.own) und kostet danach weniger.
// Zeit: ein Besuch kostet Spielzeit über addTime; Fälliges (Ereignisse, Tagesende) spielt beim Verlassen des Fensters wie nach
//   „Wait 15 minutes“ (hasPending → conversation). Geöffnet Montag bis Samstag 09:00–18:00; außerhalb nur ein Hinweis am Stuhl.
// Das Farbrad stand vorher in der Garderobe (clothes.js) und ist hierher umgezogen; dort steht nur noch die Auskunft.
(function () {
  'use strict';
  if (window.PPSalon || typeof STORY === 'undefined' || !window.PPClothes) return;
  const C = window.PPClothes, CAT = C.CAT;
  // ── Preise (SC) und Dauer (Minuten) ──
  const PRICE_CUT_NEW = 30;        // ein Schnitt, den man noch nie hatte
  const PRICE_CUT_AGAIN = 12;      // zurück zu einer schon einmal bezahlten Frisur
  const PRICE_CUT_OWN = 12;        // zurück zu den eigenen Locken
  const PRICE_DYE_CLASSIC = 24;    // Färben: eine der Standardfarben
  const PRICE_DYE_WHEEL = 32;      // Färben: eine Farbe vom Rad
  const PRICE_DYE_NATURAL = 8;     // auswaschen (Natural)
  const MIN_CUT = 15, MIN_DYE = 30, MIN_BOTH = 40;
  const OPEN_FROM = 9 * 60, OPEN_TO = 18 * 60, CLOSED_WEEKDAY = 6;   // Wochentag wie DAYNAME in _tail.html: 0 = Montag … 6 = Sonntag
  const NAME = 'Sal\'s Barbershop', HOURS = 'Open Monday to Saturday, 09:00 to 18:00.';
  const PLACE = 'w_barbershop', SPOT = 'salon_chair', CHAIR = [10, 5];   // CHAIR: nur Rückfall, die Zelle steht in world.json (Raum-Spot)

  const weekday = () => (((S.day - 1) % 7) + 7) % 7;
  // wie die übrigen Stadtläden (cards-ui.js › shopOpen): erst nach der Freigabe der Stadtläden (Flag town_shops_open; Testschalter shop_open_barber)
  const unlocked = () => !!(S && S.flags && (S.flags.shop_open_barber || S.flags.town_shops_open));
  const isOpen = () => !!S && unlocked() && weekday() !== CLOSED_WEEKDAY && S.minutes >= OPEN_FROM && S.minutes < OPEN_TO;
  const HAIR = Object.keys(CAT).filter(id => CAT[id].slot === 'hair');   // Reihenfolge des Katalogs, die eigenen Locken zuerst
  const cutPrice = (id) => (id === C.worn('hair') ? 0 : id === 'hair_default' ? PRICE_CUT_OWN : C.has(id) ? PRICE_CUT_AGAIN : PRICE_CUT_NEW);
  const isClassic = (hex) => { const P = C.hairColors(); return !!(P && P.presets.some(p => p.base === hex)); };
  const dyePrice = (hex) => ((hex || null) === C.hairColor() ? 0 : !hex ? PRICE_DYE_NATURAL : isClassic(hex) ? PRICE_DYE_CLASSIC : PRICE_DYE_WHEEL);
  const colorName = (hex) => { const P = C.hairColors(), p = P && P.presets.find(x => (x.base || null) === (hex || null)); return p ? p.name : 'Color from the wheel'; };

  // ── Farbrad aus Palettenfarben: Farbton rundum, Sättigung nach außen, Helligkeit in Stufen ──
  const LIGHT = [18, 32, 46, 60, 74, 88];                  // Helligkeitsstufen (CIE-L*) des Rads
  const WR = 8, WN = 2 * WR + 1;                           // Rad: Radius und Kantenlänge in Zellen
  let WC = 12;                                              // Zellgröße in px (ganzzahlig, beim Öffnen nach Bildschirmhöhe: groß genug für den Finger, klein genug für ein Bild)
  const labOf = (() => {
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, m = new Map();
    return (h) => {
      if (m.has(h)) return m.get(h);
      const r = lin(parseInt(h.slice(1, 3), 16)), g = lin(parseInt(h.slice(3, 5), 16)), b = lin(parseInt(h.slice(5, 7), 16));
      const f = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
      const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
      const v = [116 * y - 16, 500 * (x - y), 200 * (y - z)]; m.set(h, v); return v;
    };
  })();
  // Zelle (i, j) des Rads → nächste Palettenfarbe zu Farbton, Sättigung und Helligkeitsstufe (null außerhalb)
  const wheelCache = new Map();
  function wheel(l) {
    if (wheelCache.has(l)) return wheelCache.get(l);
    const pal = Object.keys(C.hairColors().ramps).map(h => [h, labOf(h)]), cells = [];
    for (let j = 0; j < WN; j++) for (let i = 0; i < WN; i++) {
      const u = (i - WR) / WR, v = (j - WR) / WR, r = Math.hypot(u, v); if (r > 1.04) { cells.push(null); continue; }
      const hu = Math.atan2(v, u), Ch = r * 80, L = LIGHT[l], A = Ch * Math.cos(hu), B = Ch * Math.sin(hu);
      let best = null, bd = 1e9;
      for (const [h, q] of pal) { const d = (q[0] - L) * (q[0] - L) * 1.4 + (q[1] - A) * (q[1] - A) + (q[2] - B) * (q[2] - B); if (d < bd) { bd = d; best = h; } }
      cells.push(best);
    }
    wheelCache.set(l, cells); return cells;
  }

  // ── das Fenster ──
  const DIRN = ['front', 'front right', 'right', 'back right', 'back', 'back left', 'left', 'front left'];
  let win = null;   // offenes Fenster: { box, hair, color, dir, lt, cur: [i, j] (Zelle des Rads für die Pfeiltasten), msg, spent }
  // Figur im Stuhl: alles, was Rowan trägt, aber ohne Hut (er verdeckte den Schnitt) und mit der gewählten Frisur
  const hatOn = () => !!C.worn('head');
  const look = (hair) => C.outfit().filter(id => { const sl = (CAT[id] || {}).slot; return sl !== 'hair' && sl !== 'head'; }).concat([hair]);
  const blit = (cv, f) => { if (!f) return; cv.width = f.width; cv.height = f.height; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0); };
  const bigScale = () => (window.innerHeight < 520 || window.innerWidth < 560 ? 4 : 6);
  function paintBig() { blit(win.box.querySelector('[data-sl-big]'), C.frame(win.dir, bigScale(), look(win.hair), win.color)); }
  function paintTiles() { win.box.querySelectorAll('[data-sl-icon]').forEach(cv => blit(cv, C.frame(1, 2, look(cv.dataset.slIcon), win.color))); }
  function paintWheel() {
    const cv = win.box.querySelector('[data-sl-wheel]'); if (!cv || !C.hairColors()) return;
    const g = cv.getContext('2d'), cells = wheel(win.lt), hc = win.color;
    g.clearRect(0, 0, cv.width, cv.height);
    cells.forEach((h, k) => { if (!h) return; g.fillStyle = h; g.fillRect((k % WN) * WC, ((k / WN) | 0) * WC, WC, WC); });
    // gewählte Farbe: jede Zelle mit ihr bekommt einen Rahmen (hell auf dunkel, dunkel auf hell)
    if (hc) cells.forEach((h, k) => {
      if (h !== hc) return; const x = (k % WN) * WC, y = ((k / WN) | 0) * WC;
      g.fillStyle = labOf(h)[0] > 55 ? '#12101f' : '#fff8e8';
      g.fillRect(x, y, WC, 2); g.fillRect(x, y + WC - 2, WC, 2); g.fillRect(x, y, 2, WC); g.fillRect(x + WC - 2, y, 2, WC);
    });
    // Helligkeitsknöpfe: Grau der Stufe
    win.box.querySelectorAll('[data-sl-ltc]').forEach(i => { i.style.background = wheel(Number(i.dataset.slLtc))[WR * WN + WR]; });
    win.box.querySelectorAll('[data-sl-lt]').forEach(b => b.classList.toggle('on', Number(b.dataset.slLt) === win.lt));
  }
  const swatch = (hex) => { const P = C.hairColors(), sw = hex ? P.ramps[hex] : P.source; return '<i style="background:' + sw[4] + '"></i><i style="background:' + sw[3] + '"></i><i style="background:' + sw[2] + '"></i>'; };
  // Rechnung, Markierungen und Texte nachziehen (das Fenster wird nur einmal aufgebaut: Fokus und Rollstand bleiben)
  function update() {
    const box = win.box, wornHair = C.worn('hair'), cut = cutPrice(win.hair), dy = dyePrice(win.color), total = cut + dy;
    const mins = cut && dy ? MIN_BOTH : cut ? MIN_CUT : dy ? MIN_DYE : 0, open = isOpen();
    box.querySelectorAll('[data-sl-hair]').forEach(b => {
      const id = b.dataset.slHair, now = id === wornHair;
      b.classList.toggle('on', id === win.hair); b.classList.toggle('now', now);
      b.querySelector('.sl-p').textContent = now ? 'Yours now' : cutPrice(id) + ' SC';
    });
    box.querySelectorAll('[data-sl-dye]').forEach(b => b.classList.toggle('on', (b.dataset.slDye || null) === win.color));
    box.querySelector('[data-sl-rotn]').textContent = DIRN[win.dir];
    box.querySelector('[data-sl-coins]').textContent = S.coins + ' SC';
    const x = CAT[win.hair];
    box.querySelector('[data-sl-det]').innerHTML = '<div><b>' + esc(x.name) + '</b>' + (win.hair === wornHair ? ' <span class="note">(yours now)</span>' : '') + '<br>' + esc(x.text) + '</div>';
    const line = (k, v, p) => '<div class="sl-row"><span>' + k + '</span><span class="sl-v">' + v + '</span><span class="sl-n">' + p + '</span></div>';
    let why = '';
    if (!open) why = 'The shop is closed now. ' + HOURS;
    else if (!total) why = 'Nothing to pay yet: choose a cut or a color.';
    else if (S.coins < total) why = 'Not enough SC: you have ' + S.coins + ' SC.';
    box.querySelector('[data-sl-bill]').innerHTML =
      line('Cut', esc(x.name), cut ? cut + ' SC' : 'no change')
      + line('Color', '<span class="sl-sw">' + swatch(win.color) + '</span> ' + esc(colorName(win.color)), dy ? dy + ' SC' : 'no change')
      + '<div class="sl-row sl-sum"><span>Total</span><span class="sl-v">' + (mins ? 'takes ' + mins + ' min' : '') + '</span><span class="sl-n">' + total + ' SC</span></div>'
      + '<div class="note sl-why">' + esc(win.msg && !total ? win.msg : why) + '</div>';
    const pay = box.querySelector('[data-sl-pay]');
    pay.textContent = 'Pay ' + total + ' SC'; pay.disabled = !open || !total || S.coins < total;
  }
  function pay() {
    if (!win || !isOpen()) return;
    const hair = win.hair, color = win.color, cut = cutPrice(hair), dy = dyePrice(color), total = cut + dy;
    if (!total || S.coins < total) return;
    const mins = cut && dy ? MIN_BOTH : cut ? MIN_CUT : MIN_DYE;
    mutate(s => { s.coins -= total; });                    // wie in den Läden: Guthaben, Speichern, Kopfleiste
    if (cut) { C.give(hair); C.wear(hair); }               // neue Frisur gehört ab jetzt dazu; wear() speichert und zieht die Figur nach
    if (dy) C.dye(color);
    try { sfx('shop_purchase', .5); } catch (e) {}
    addTime(mins); win.spent = true;
    win.msg = 'Paid ' + total + ' SC. ' + mins + ' minutes have passed.';
    try { refresh(); } catch (e) {}
    paintTiles(); paintBig(); paintWheel(); update();
  }
  function close() {
    const o = $('overlay'), spent = win && win.spent; win = null; o.hidden = true; o.innerHTML = '';
    // Die Zeit ist gelaufen: Fälliges spielt jetzt, genau wie nach „Wait 15 minutes“ (wait15 in _tail.html)
    if (spent && !busy) { if (hasPending()) conversation(async () => {}, [], S.location); else refresh(); }
  }
  function openMenu() {
    if (!S) return;
    if (!isOpen()) { showPanel(NAME, '<p>Closed. ' + HOURS + '</p>'); return; }
    const P = C.hairColors();
    if (!P) { showPanel(NAME, '<p>The price list is still being hung up. Try again in a moment.</p>'); return; }
    const o = $('overlay'); o.hidden = false;
    const cur = C.hairColor();
    let lt = 2; if (cur) for (let l = 0; l < LIGHT.length; l++) if (wheel(l).includes(cur)) { lt = l; break; }
    WC = window.innerHeight < 700 || window.innerWidth < 640 ? 8 : 10;
    // EIN Bild: links die Figur mit den Richtungen, rechts oben die Frisuren (scrollt in sich), rechts unten die angepinnte Farbwahl
    // (immer sichtbar), ganz unten die Rechnung. Das Fenster hat feste Höhe; nur die Frisurenliste rollt.
    let h = '<div class="sl-win"><div class="sl-head"><h2>' + esc(NAME) + '</h2><div class="note">' + HOURS.replace(/\.$/, '') + ' · You have <span class="ppc-coin" data-sl-coins="1"></span></div></div>'
      + '<div class="sl-main"><div class="sl-stage"><canvas class="cl-big" data-sl-big="1"></canvas>'
      + '<div class="cl-rot"><button data-sl-rot="-1" title="Turn left">&lt;</button><span data-sl-rotn="1"></span><button data-sl-rot="1" title="Turn right">&gt;</button></div>'
      + (hatOn() ? '<div class="note sl-hat">Shown without your hat.</div>' : '') + '</div><div class="sl-side">';
    h += '<section class="sl-box sl-cut"><div class="sl-bh"><span>CUT · ' + MIN_CUT + ' MIN</span><span class="note">new ' + PRICE_CUT_NEW + ' · had before ' + PRICE_CUT_AGAIN + ' · own curls ' + PRICE_CUT_OWN + ' SC</span></div><div class="sl-scroll"><div class="cl-grid sl-grid">';
    for (const id of HAIR) h += '<button class="cl-t sl-t" data-sl-hair="' + id + '"><canvas data-sl-icon="' + id + '" width="36" height="72"></canvas><span class="sl-nm">' + esc(CAT[id].name) + '</span><span class="sl-p"></span></button>';
    h += '</div></div><div class="pk-det cl-det sl-det" data-sl-det="1"></div></section>';
    h += '<section class="sl-box sl-col"><div class="sl-bh"><span>COLOR · ' + MIN_DYE + ' MIN</span><span class="note">classic ' + PRICE_DYE_CLASSIC + ' · wheel ' + PRICE_DYE_WHEEL + ' · natural ' + PRICE_DYE_NATURAL + ' SC</span></div><div class="sl-colbody">'
      + '<div class="sl-wheel"><canvas data-sl-wheel="1" tabindex="0" width="' + WN * WC + '" height="' + WN * WC + '" title="Pick a color (arrow keys move)"></canvas><div class="sl-light">';
    for (let i = LIGHT.length - 1; i >= 0; i--) h += '<button class="sl-lt" data-sl-lt="' + i + '" title="' + (i === LIGHT.length - 1 ? 'Lightest' : i === 0 ? 'Darkest' : 'Lighter / darker') + '"><i data-sl-ltc="' + i + '"></i></button>';
    h += '</div></div><div class="sl-dye">';
    for (const p of P.presets) h += '<button class="sl-swb" data-sl-dye="' + (p.base || '') + '" title="' + esc(p.name) + '">' + swatch(p.base) + '</button>';
    h += '</div></div></section></div></div>'
      + '<div class="sl-bill"><div class="sl-rows" data-sl-bill="1"></div><p><button data-sl-pay="1"></button> <button id="ovok">Leave</button></p></div></div>';
    
    o.innerHTML = h;
    const box = o.firstChild;
    win = { box, hair: C.worn('hair'), color: cur, dir: 0, lt, cur: [WR, WR], msg: '', spent: false };
    const click = () => { try { sfx('ui_click', .3); } catch (e) {} };
    const setColor = (hex) => { win.color = hex || null; win.msg = ''; paintTiles(); paintBig(); paintWheel(); update(); };
    box.querySelectorAll('[data-sl-rot]').forEach(b => b.onclick = () => { win.dir = (win.dir + Number(b.dataset.slRot) + 8) % 8; click(); paintBig(); update(); });
    box.querySelectorAll('[data-sl-hair]').forEach(b => b.onclick = () => { win.hair = b.dataset.slHair; win.msg = ''; click(); paintBig(); update(); });
    box.querySelectorAll('[data-sl-dye]').forEach(b => b.onclick = () => { click(); setColor(b.dataset.slDye); });
    box.querySelectorAll('[data-sl-lt]').forEach(b => b.onclick = () => { win.lt = Number(b.dataset.slLt); click(); paintWheel(); });
    const wv = box.querySelector('[data-sl-wheel]');
    const cell = (i, j) => (i < 0 || j < 0 || i >= WN || j >= WN ? null : wheel(win.lt)[j * WN + i]);
    wv.onclick = (e) => {
      const r = wv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * WN), j = Math.floor((e.clientY - r.top) / r.height * WN), hx = cell(i, j);
      if (!hx) return; win.cur = [i, j]; click(); setColor(hx);
    };
    wv.onkeydown = (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const i = win.cur[0] + d[0], j = win.cur[1] + d[1], hx = cell(i, j); if (!hx) return;
      win.cur = [i, j]; setColor(hx);
    };
    box.querySelector('[data-sl-pay]').onclick = pay;
    $('ovok').onclick = close;
    paintBig(); paintTiles(); paintWheel(); update();
  }
  // nachgeladene Layer (jede Frisur ist eine eigene Datei): Bildchen und Figur des offenen Fensters neu zeichnen
  C.onLoaded(() => { if (win && win.box.isConnected) { paintTiles(); paintBig(); } });

  const css = document.createElement('style');
  css.textContent = '#overlay>.sl-win{display:flex;flex-direction:column;gap:8px;max-width:880px;height:min(94vh,780px);overflow:hidden;padding:10px 14px}'
    + '.sl-head{flex:0 0 auto;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.sl-head h2{margin:0}.sl-head .note{font-size:16px}'
    + '.sl-main{flex:1 1 auto;min-height:0;display:flex;gap:14px}'
    + '.sl-stage{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:6px;width:min(190px,28%)}.sl-stage .cl-big{max-width:100%;height:auto;max-height:calc(100% - 60px)}.sl-hat{font-size:15px;text-align:center}'
    + '.sl-side{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:10px}'
    + '.sl-box{display:flex;flex-direction:column;min-height:0;background:#12101f;box-shadow:0 0 0 2px #3e3e51;padding:6px 8px 6px}'
    + '.sl-bh{flex:0 0 auto;display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;font-family:var(--title);font-size:13px;letter-spacing:.08em;color:var(--gold);padding-bottom:4px}.sl-bh .note{font-family:var(--body);letter-spacing:0;font-size:15px}'
    + '.sl-cut{flex:1 1 0}.sl-scroll{flex:1 1 0;min-height:0;overflow-y:auto;padding:4px 6px 4px 2px;scrollbar-color:var(--gold) var(--edge);scrollbar-width:thin}'
    + '.sl-det{flex:0 0 auto;margin:6px 0 0;padding:4px 8px;font-size:15px;line-height:1.05}'
    + '.sl-col{flex:0 0 auto}.sl-colbody{display:flex;gap:14px;align-items:flex-start}'
    + '.sl-t{display:flex;flex-direction:column;align-items:center;width:88px;padding:4px 2px;line-height:1.05;text-align:center;font-size:15px}.sl-t canvas{margin:0 auto 2px}'
    + '.sl-nm{display:block;min-height:32px;color:var(--text)}.sl-p{display:block;color:var(--gold)}.sl-t.now .sl-p{color:var(--dim)}'
    + '.sl-t.now:not(.on){box-shadow:0 0 0 2px #9ba3ca}'
    + '.sl-dye{flex:1 1 auto;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start}.sl-swb{display:flex;padding:4px;background:#1a1a2e;border:0;box-shadow:0 0 0 2px #3e3e51}'
    + '.sl-swb i{display:block;width:9px;height:28px}.sl-swb.on{box-shadow:0 0 0 2px #fbc86a,0 0 0 4px #12101f}'
    + '.sl-sw{display:inline-flex;vertical-align:middle;padding:2px;background:#1a1a2e;box-shadow:0 0 0 2px #3e3e51}.sl-sw i{display:block;width:5px;height:12px}'
    + '.sl-wheel{flex:0 0 auto;display:flex;align-items:flex-start;gap:8px}.sl-wheel canvas{image-rendering:pixelated;cursor:pointer;background:#1a1a2e;padding:4px;box-shadow:0 0 0 2px #3e3e51;touch-action:manipulation}'
    + '.sl-wheel canvas:focus-visible{outline:none;box-shadow:0 0 0 2px #fbc86a}'
    + '.sl-light{display:flex;flex-direction:column;gap:5px}.sl-lt{padding:3px;line-height:0;background:#1a1a2e;border:0;box-shadow:0 0 0 2px #3e3e51}.sl-lt i{display:block;width:26px;height:18px}'
    + '.sl-lt.on{box-shadow:0 0 0 2px #fbc86a,0 0 0 4px #12101f}'
    + '.sl-bill{flex:0 0 auto;box-shadow:0 -2px 0 var(--edge);padding:6px 0 0;display:flex;gap:16px;align-items:flex-end}.sl-rows{flex:1 1 auto;min-width:0}.sl-bill p{margin:0;flex:0 0 auto;display:flex;gap:8px}'
    + '.sl-row{display:flex;gap:10px;align-items:center;font-size:18px;line-height:1.15}.sl-row>span:first-child{flex:0 0 52px;color:var(--dim)}.sl-v{flex:1 1 auto;min-width:0}.sl-n{flex:0 0 auto;color:var(--gold)}'
    + '.sl-sum{margin-top:2px;box-shadow:0 -2px 0 var(--edge)}.sl-sum .sl-v{color:var(--dim)}.sl-why{min-height:18px;font-size:15px}'
    + '@media (max-width:640px){.sl-main{flex-direction:column}.sl-stage{flex-direction:row;width:auto;align-items:center}.sl-stage .cl-big{max-height:150px}.sl-colbody{flex-wrap:wrap}.sl-t{width:calc(33.3% - 4px)}.sl-bill{flex-wrap:wrap}}'
    // niedriger Bildschirm (Handy quer): kleinere Kacheln, Rechnung in Zeilen nebeneinander
    + '@media (max-height:620px){#overlay>.sl-win{height:98vh;padding:6px 10px;gap:4px}.sl-head h2{font-size:16px}.sl-head .note{font-size:14px}.sl-t{width:72px}.sl-nm{min-height:26px;font-size:13px}.sl-bh .note{display:none}'
    + '.sl-row{font-size:15px}.sl-why{display:none}.sl-stage{width:104px}.sl-stage .cl-big{max-height:130px}.sl-box{padding:4px 6px}.sl-det{display:none}'
    + '.sl-stage .cl-rot span{display:none}.sl-stage .cl-rot{gap:12px;margin-top:2px}.sl-side{flex-direction:row;gap:8px}.sl-cut{flex:1 1 0;min-width:0}.sl-col{flex:0 0 232px}.sl-colbody{flex-direction:column;gap:6px}.sl-dye{gap:4px}.sl-swb{padding:2px}.sl-swb i{width:6px;height:14px}.sl-lt i{width:20px;height:11px}'
    + '.sl-bill{padding-top:4px;gap:10px;align-items:center}.sl-rows{display:flex;flex-wrap:wrap;gap:0 14px}.sl-sum{box-shadow:none;margin:0}.sl-row>span:first-child{flex:0 0 auto}.sl-v{flex:0 1 auto}}';
  document.head.append(css);

  // Der Stuhl als Stelle auf der Karte; außerhalb der Öffnungszeiten trägt er nur den Hinweis
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    let room = null; try { room = CMAP && CMAP.inner ? CMAP.inner(PLACE) : null; } catch (e) {}
    if (!room || !S) return [];
    const open = isOpen();
    // die Zelle des Stuhls nennt der Raum selbst (world.json › spots, aus tools/mapgen/w5_salon.py): zieht der Stuhl um, zieht die Stelle mit
    let at = CHAIR; try { const sp = (CMAP.D.maps[room].spots || []).find(x => x.id === SPOT); if (sp) at = [sp.x, sp.y]; } catch (e) {}
    return [{ id: 'salon_chair' + (open ? '' : ':closed'), label: open ? 'Sit down in the barber chair' : NAME + ' (closed)', map: room, tx: at[0], ty: at[1], act: openMenu }];
  });
  window.PPSalon = { open: openMenu, isOpen, cutPrice, dyePrice,
    PRICE: { cutNew: PRICE_CUT_NEW, cutAgain: PRICE_CUT_AGAIN, cutOwn: PRICE_CUT_OWN, dyeClassic: PRICE_DYE_CLASSIC, dyeWheel: PRICE_DYE_WHEEL, dyeNatural: PRICE_DYE_NATURAL },
    MINUTES: { cut: MIN_CUT, dye: MIN_DYE, both: MIN_BOTH } };
})();
