// Menüpunkt „Calendar“: die Termine, die Rowan kennt, nach Tagen (heute hervorgehoben, Vergangenes gedämpft).
// Läuft nach _tail.html (nutzt S, W, $, esc, cmpFmtTime, unlockAudio, sfx, showPanel, met).
// Neue Termine: einen Eintrag in DATES ergänzen. day und at dürfen Funktionen des Spielstands sein; known(s) entscheidet,
// ob Rowan davon weiß (ohne known: immer bekannt).
(function () {
  'use strict';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const placeName = (id) => (W.locations[id] && W.locations[id].name) || id;
  const DATES = [
    { day: 1, at: '10:40', title: 'The ferry ties up at Caldera Key', place: 'ferry_dock', note: 'From the admission letter.' },
    { day: 1, at: '13:30', title: 'Placement Duels: all thirty-eight first-years at once, three Swiss rounds, to set a starting rank', place: 'trial_dome', known: (s) => s.minutes >= 640 || !!s.flags.ferry_arrived || s.day > 1 },
    { day: 1, at: '18:00', title: 'Welcome supper for the Commons', place: 'commons_kitchen', known: (s) => s.location.indexOf('commons') === 0 || s.day > 1 || s.minutes >= 900 },
    { day: 3, at: '14:30', title: 'Club Fair: stalls round the fountain', place: 'quad', known: (s) => s.day >= 2 },
    { day: 2, at: '07:45', title: 'Ladder Season 1 opens: the first-years go up on the board', place: 'quad', known: (s) => !!s.flags.placement_done || s.day > 1 },
    { day: 8, at: '07:45', title: 'The first weekly ladder sheet is printed', place: 'quad', note: 'A fresh sheet every Monday.', known: (s) => !!s.flags.placement_done || s.day > 1 },
    { day: 10, at: '14:00', title: 'Ladder register: countersign your list by the Evening bell', place: 'council_room', note: 'Late: ten ranks.', known: (s) => s.day >= 8 },
    { day: (s) => (s.vars && s.vars.tod_day) || null, at: '21:45', title: "Fiona's Truth or Dare", place: 'bonfire_pit', known: (s) => !!s.flags.tod_invited },
  ];
  const val = (v, s) => (typeof v === 'function' ? v(s) : v);
  const mins = (t) => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; };

  function openCalendar() {
    if (!S) return;
    try { unlockAudio(); } catch (e) {}
    sfx('ui_prompt_open', .35);
    const list = DATES.map(d => ({ d, day: val(d.day, S), at: val(d.at, S) })).filter(x => x.day && (!x.d.known || x.d.known(S)))
      .sort((a, b) => a.day - b.day || mins(a.at) - mins(b.at));
    let h = '<div class="note">What you know is coming. New dates appear when someone tells you about them.</div>';
    let cur = null;
    for (const x of list) {
      if (x.day !== cur) {
        cur = x.day;
        const today = x.day === S.day;
        h += '<div class="hh"' + (today ? ' style="color:var(--cyan)"' : '') + '>DAY ' + x.day + ' · ' + DAYS[(x.day - 1) % 7].toUpperCase() + (today ? ' · TODAY' : '') + '</div>';
      }
      const past = x.day < S.day || (x.day === S.day && mins(x.at) + 60 < S.minutes);
      h += '<div style="display:flex;gap:10px;' + (past ? 'color:var(--dim)' : '') + '"><b style="font-weight:400;min-width:3.2em;color:' + (past ? 'var(--dim)' : 'var(--gold)') + '">' + esc(x.at) + '</b><span>' + esc(x.d.title) + '<br><span class="note">' + esc(placeName(x.d.place)) + (x.d.note ? ' · ' + esc(x.d.note) : '') + '</span></span></div>';
    }
    if (!list.length) h += '<div class="note">Nothing yet.</div>';
    showPanel('Calendar', h);
  }
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bCal'; btn.textContent = 'Calendar'; btn.title = 'Dates you know about';
  btn.onclick = openCalendar;
  const mapBtn = $('bMap'); if (mapBtn && mapBtn.parentNode) mapBtn.parentNode.insertBefore(btn, mapBtn.nextSibling);
  window.openCalendar = openCalendar;
})();
