// Speichern und Laden: sechs Speicherplätze im Browser, dazu Export/Import als Datei (für einen anderen Browser oder als Sicherung).
// Gespeichert wird nur, wenn man frei herumlaufen kann (nicht mitten in einem Gespräch), denn der Stand merkt sich keine Stelle
// innerhalb einer Szene. Laden schreibt den Stand als laufenden Spielstand und startet die Seite neu (wie „Restart“).
// Der Stand merkt sich die Stelle auf der Karte (S.mapPos, markPos in _tail.html); Laden setzt Rowan genau dorthin.
// Läuft nach _tail.html (nutzt S, KEY, $, esc, W, view, busy, cmpFmtTime, unlockAudio, sfx, markPos).
(function () {
  'use strict';
  const SLOTS = 6, slotKey = (n) => KEY + '_slot' + n;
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
  let msg = '';
  const note = (t) => { msg = t; const n = $('svNote'); if (n) { n.textContent = t; n.hidden = !t; } };
  function draw(o) {
    const free = canSave();
    let h = '<div><h2>Save and Load</h2><div class="note">' + (free ? (window.ppAcademyHooks ? 'Your game and these slots are kept on your Pixel Parties account.' : 'Saves stay in this browser. Export a file to keep one somewhere else.') : 'You can save once you are free to walk around, not in the middle of a conversation. Loading works any time.') + '</div><div class="sv-list">';
    for (let n = 1; n <= SLOTS; n++) {
      const e = read(n);
      h += '<div class="sv-row"><span class="sv-n">' + n + '</span><span class="sv-t">' + (e ? '<b>' + esc(who(e.state)) + '</b> · ' + esc(when(e.state)) + '<br><span class="note">' + esc(placeName(e.state)) + ' · saved ' + esc(stamp(e.at)) + '</span>' : '<span class="note">Empty</span>') + '</span>'
        + '<button data-save="' + n + '"' + (free ? '' : ' disabled') + '>' + (e ? 'Overwrite' : 'Save here') + '</button>'
        + (e ? '<button data-load="' + n + '">Load</button><button data-del="' + n + '">Delete</button>' : '') + '</div>';
    }
    h += '</div><div class="hh">FILE</div><p><button id="svExp">Export current game</button> <button id="svImp">Import a save file</button><input id="svFile" type="file" accept=".json,application/json" hidden></p>'
      + '<p class="note" id="svNote"' + (msg ? '' : ' hidden') + '>' + esc(msg) + '</p><p><button id="ovok">Close</button></p></div>';
    o.innerHTML = h;
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; msg = ''; };
    o.querySelectorAll('[data-save]').forEach(b => b.onclick = () => {
      const n = +b.dataset.save; if (!canSave()) return;
      if (read(n) && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really overwrite?'; return; }
      try { markPos(); const entry = { at: Date.now(), state: S }; localStorage.setItem(slotKey(n), JSON.stringify(entry)); if (window.ppAcademyHooks) window.ppAcademyHooks.slot(n, entry); msg = 'Saved in slot ' + n + (window.ppAcademyHooks ? ' (on your account).' : '.'); sfx('buff', .4); } catch (e) { msg = 'Could not save: the browser has no room or does not allow it.'; }
      draw(o);
    });
    o.querySelectorAll('[data-load]').forEach(b => b.onclick = () => {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Load? Unsaved progress is lost'; return; }
      const e = read(+b.dataset.load); if (e) loadState(e.state);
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
  st.textContent = '.sv-list{margin:10px 0}.sv-row{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:2px solid #2a2640}.sv-n{font-family:var(--title);color:var(--gold);width:1.4em}.sv-t{flex:1;line-height:1.3}'
    + '@media (max-width:560px){.sv-row{flex-wrap:wrap}.sv-t{flex-basis:80%}}';
  document.head.append(st);
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bSave'; btn.textContent = 'Save / Load'; btn.title = 'Save and load'; btn.onclick = openSave;
  const reset = $('bReset'); reset.parentNode.insertBefore(btn, reset);
  window.openSave = openSave;
})();
