// Speichern und Laden: zwanzig Speicherplätze je Account (im Browser, am Account gespiegelt), dazu Export/Import als Datei (für einen anderen
// Browser oder als Sicherung). Jede Karte zeigt Rowan so, wie er im Stand aussieht (Frisur, Kleidung: PPClothes.preview).
// Testwerkzeug (nur im Entwicklermodus, ?dev): Auf den leeren Plätzen 7–16 liegen Test-Stände zu wichtigen Zeitpunkten (testsaves.json,
// erzeugt von tools/testsaves.js: Ende jedes Tages kurz vor dem Schlafen, „Unterricht gerade fertig“). Wer einen Platz selbst belegt, sieht seinen eigenen Stand.
// Gespeichert wird nur, wenn man frei herumlaufen kann (nicht mitten in einem Gespräch), denn der Stand merkt sich keine Stelle
// innerhalb einer Szene. Laden schreibt den Stand als laufenden Spielstand und startet die Seite neu (wie „Restart“).
// Der Stand merkt sich die Stelle auf der Karte (S.mapPos, markPos in _tail.html); Laden setzt Rowan genau dorthin.
// Läuft nach _tail.html (nutzt S, KEY, $, esc, W, view, busy, cmpFmtTime, unlockAudio, sfx, markPos).
(function () {
  'use strict';
  const SLOTS = 20, TEST_FROM = 7, slotKey = (n) => KEY + '_slot' + n;
  const read = (n) => { try { const r = localStorage.getItem(slotKey(n)); return r ? JSON.parse(r) : null; } catch (e) { return null; } };
  const canSave = () => !!S && view === 'map' && !busy;
  const placeName = (s) => (W.locations[s.location] && W.locations[s.location].name) || s.location;
  const who = (s) => ((s.vars && s.vars.pn) || 'Roman') + ' ' + ((s.vars && s.vars.pl) || 'Carter');
  const stamp = (t) => { const d = new Date(t); const p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const when = (s) => 'Day ' + s.day + ' · ' + DAYS[(s.day - 1) % 7] + ' ' + cmpFmtTime(s.minutes);
  function loadState(st) {
    if (!st || st.v !== 3) { note('That is not a save from this game.'); return; }
    try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem(KEY + '_at', String(Date.now())); } catch (e) { note('Your browser does not allow storing the game here.'); return; }
    if (window.ppAcademyHooks) window.ppAcademyHooks.loaded(st);
    location.reload();
  }
  // Rowan wie im Stand: Frisur und Kleidung aus dem Stand selbst (nicht aus dem laufenden Spiel)
  const rowanPic = (state, scale) => {
    try { const C = window.PPClothes; if (C && C.preview) { const c = C.preview(state, 0, scale); if (c) return c; } } catch (e) {}
    try { return window.playerSprite ? window.playerSprite(scale, 0) : null; } catch (e) { return null; }
  };
  const isDev = () => { try { const a = $('app'); return !!(a && a.classList.contains('dev')); } catch (e) { return false; } };
  // Test-Stände: nur im Entwicklermodus, einmal nachgeladen (eigene Datei, nicht im Spiel selbst)
  let TEST = null, testAsked = false;
  const loadTests = () => { if (testAsked || !isDev()) return; testAsked = true; fetch('testsaves.json').then(r => r.ok ? r.json() : null).then(j => { TEST = j && j.saves ? j.saves : null; const o = $('overlay'); if (TEST && !o.hidden && $('svGrid')) draw(o); }).catch(() => {}); };
  const testAt = (n) => (isDev() && TEST && TEST.find(t => t.slot === n)) || null;
  // Ein Test-Stand übernimmt Namen und Haarfarbe des laufenden Spiels, damit man sich selbst wiedererkennt
  const asMine = (st) => { try { if (S && S.vars) { st.vars = st.vars || {}; if (S.vars.pn) st.vars.pn = S.vars.pn; if (S.vars.pl) st.vars.pl = S.vars.pl; } st.flags = st.flags || {}; st.flags.pn_set = true;
    if (S && S.clothes && S.clothes.hc) { st.clothes = st.clothes || {}; st.clothes.hc = S.clothes.hc; } } catch (e) {} return st; };
  let msg = '';
  const note = (t) => { msg = t; const n = $('svNote'); if (n) { n.textContent = t; n.hidden = !t; } };
  function card(n, e, t, free) {
    const st = e ? e.state : t ? t.state : null, test = !e && !!t;
    let h = '<div class="sv-card' + (st ? '' : ' sv-empty') + (test ? ' sv-test' : '') + '"><div class="sv-pic" data-pic="' + n + '"><span class="sv-n">' + n + '</span></div><div class="sv-info">';
    if (st) {
      h += '<div class="sv-name">' + (test ? esc(t.title) : esc(who(st))) + '</div>'
        + '<div class="sv-when">' + esc(when(st)) + '</div>'
        + '<div class="note">' + esc(placeName(st)) + (e ? ' · saved ' + esc(stamp(e.at)) : '') + '</div>'
        + (test ? '<div class="sv-tag">TEST SAVE</div><div class="note">' + esc(t.note || '') + '</div>' : '');
    } else h += '<div class="sv-name sv-dim">Empty</div><div class="note">Nothing saved here yet.</div>';
    h += '<div class="sv-btns"><button class="sv-b" data-save="' + n + '"' + (free ? '' : ' disabled') + '>' + (e ? 'Overwrite' : 'Save here') + '</button>'
      + (st ? '<button class="sv-b" data-load="' + n + '">Load</button>' : '') + (e ? '<button class="sv-b" data-del="' + n + '">Delete</button>' : '') + '</div></div></div>';
    return h;
  }
  function draw(o) {
    const free = canSave(); loadTests();
    const now = S ? '<div class="sv-now"><div class="sv-pic sv-pic-now" data-pic="now"></div><div><div class="sv-name">' + esc(who(S)) + '</div><div class="sv-when">' + esc(when(S)) + '</div><div class="note">' + esc(placeName(S)) + ' · the game you are playing</div></div></div>' : '';
    let h = '<div class="sv-wrap"><h2>Save and Load</h2>' + now + '<div class="note sv-help">' + (free ? (window.ppAcademyHooks ? 'Your game and these slots are kept on your Pixel Parties account.' : 'Saves stay in this browser. Export a file to keep one somewhere else.') : 'You can save once you are free to walk around, not in the middle of a conversation. Loading works any time.')
      + (isDev() && TEST ? ' <span class="sv-devnote">Slots ' + TEST_FROM + '–' + (TEST_FROM + TEST.length - 1) + ' hold test saves for key moments while they are empty.</span>' : '') + '</div><div class="sv-grid" id="svGrid">';
    for (let n = 1; n <= SLOTS; n++) h += card(n, read(n), testAt(n), free);
    h += '</div><div class="hh">FILE</div><p><button id="svExp">Export current game</button> <button id="svImp">Import a save file</button><input id="svFile" type="file" accept=".json,application/json" hidden></p>'
      + '<p class="note" id="svNote"' + (msg ? '' : ' hidden') + '>' + esc(msg) + '</p><p><button id="ovok">Close</button></p></div>';
    o.innerHTML = h;
    o.querySelectorAll('[data-pic]').forEach(el => {
      const k = el.dataset.pic, e = k === 'now' ? null : read(+k), t = k === 'now' || e ? null : testAt(+k), st = k === 'now' ? S : e ? e.state : t ? t.state : null;
      const c = st ? rowanPic(st, k === 'now' ? 4 : 3) : null; if (c) el.append(c);
      else if (!st) el.classList.add('sv-pic-empty');
    });
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; msg = ''; };
    o.querySelectorAll('[data-save]').forEach(b => b.onclick = () => {
      const n = +b.dataset.save; if (!canSave()) return;
      if (read(n) && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really overwrite?'; return; }
      try { markPos(); const entry = { at: Date.now(), state: S }; localStorage.setItem(slotKey(n), JSON.stringify(entry)); if (window.ppAcademyHooks) window.ppAcademyHooks.slot(n, entry); msg = 'Saved in slot ' + n + (window.ppAcademyHooks ? ' (on your account).' : '.'); sfx('buff', .4); } catch (e) { msg = 'Could not save: the browser has no room or does not allow it.'; }
      draw(o);
    });
    o.querySelectorAll('[data-load]').forEach(b => b.onclick = () => {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Load? Unsaved progress is lost'; return; }
      const n = +b.dataset.load, e = read(n), t = e ? null : testAt(n);
      if (e) loadState(e.state); else if (t) loadState(asMine(JSON.parse(JSON.stringify(t.state))));
    });
    o.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really delete?'; return; }
      try { localStorage.removeItem(slotKey(+b.dataset.del)); } catch (e) {} if (window.ppAcademyHooks) window.ppAcademyHooks.slot(+b.dataset.del, null); msg = 'Slot ' + b.dataset.del + ' is empty again.'; draw(o);
    });
    $('svExp').onclick = () => {
      markPos();
      const blob = new Blob([JSON.stringify({ game: 'academy-playtest', at: Date.now(), state: S }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'academy-' + who(S).replace(/\s+/g, '-').toLowerCase() + '-day' + S.day + '-' + cmpFmtTime(S.minutes).replace(':', '') + '.json';
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); note('Exported. Keep the file somewhere safe.');
    };
    $('svImp').onclick = () => $('svFile').click();
    $('svFile').onchange = (ev) => {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      f.text().then(t => { let j = null; try { j = JSON.parse(t); } catch (e) {} loadState(j && j.state ? j.state : j); }).catch(() => note('The file could not be read.'));
    };
  }
  function openSave() { if (!S) return; unlockAudio(); sfx('ui_prompt_open', .35); msg = ''; const o = $('overlay'); o.hidden = false; draw(o); }

  const st = document.createElement('style');
  st.textContent = '.sv-wrap{display:block}.sv-now{display:flex;gap:12px;align-items:center;margin:6px 0 10px;padding:8px;background:var(--bg);box-shadow:0 0 0 2px var(--edge)}'
    + '.sv-help{margin:0 0 10px}.sv-devnote{color:var(--cyan)}'
    + '.sv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px;margin:8px 0 12px}'
    + '.sv-card{display:flex;gap:10px;padding:8px;background:var(--panel2);box-shadow:0 0 0 2px var(--edge),0 3px 0 2px #000}'
    + '.sv-card.sv-empty{background:var(--panel);box-shadow:0 0 0 2px #2a2640,0 3px 0 2px #000}.sv-card.sv-test{box-shadow:0 0 0 2px var(--cyan),0 3px 0 2px #000}'
    + '.sv-pic{position:relative;flex:none;width:96px;min-height:120px;display:flex;align-items:flex-end;justify-content:center;background:var(--bg);box-shadow:0 0 0 2px var(--edge);overflow:hidden}'
    + '.sv-pic canvas{display:block;image-rendering:pixelated;max-width:100%;height:auto}.sv-pic-now{width:112px;min-height:136px}.sv-pic-empty{opacity:.5}'
    + '.sv-n{position:absolute;left:0;top:0;z-index:1;font-family:var(--title);color:var(--gold);background:#000;padding:0 6px;font-size:18px}'
    + '.sv-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.sv-name{font-family:var(--title);color:var(--gold);font-size:19px;line-height:1.1}.sv-dim{color:var(--dim)}'
    + '.sv-when{color:var(--text)}.sv-tag{align-self:flex-start;margin-top:2px;padding:0 6px;font-family:var(--title);font-size:14px;color:#000;background:var(--cyan)}'
    + '.sv-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:6px}.sv-b{padding:2px 9px;font-size:17px;text-align:center}'
    + '@media (max-width:560px){.sv-grid{grid-template-columns:1fr}.sv-pic{width:80px;min-height:104px}}';
  document.head.append(st);
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bSave'; btn.textContent = 'Save / Load'; btn.title = 'Save and load'; btn.onclick = openSave;
  const reset = $('bReset'); reset.parentNode.insertBefore(btn, reset);
  window.openSave = openSave;
})();
