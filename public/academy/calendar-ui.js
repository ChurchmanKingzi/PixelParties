// Menüpunkt „Calendar“: die Termine, die Rowan kennt, nach Tagen (heute hervorgehoben, Vergangenes gedämpft).
// Läuft nach _tail.html (nutzt S, W, $, esc, cmpFmtTime, unlockAudio, sfx, showPanel, met).
// Neue Termine: einen Eintrag in DATES ergänzen (Story-Dateien, die vorher laden: (window.ppDatesExtra = window.ppDatesExtra || []).push({ … })). day, at, title, short, place und note dürfen Funktionen des Spielstands sein; known(s) entscheidet,
// ob Rowan davon weiß (ohne known: immer bekannt).
(function () {
  'use strict';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const placeName = (id) => (W.locations[id] && W.locations[id].name) || id;
  const DATES = [
    { day: 1, at: '10:40', title: 'The ferry ties up at Caldera Key', short: 'Docking', place: 'ferry_dock', note: 'From the admission letter.' },
    { day: 1, at: '13:30', short: 'Placements', title: 'Placement Duels: all thirty-eight first-years at once, three Swiss rounds, to set a starting rank', place: 'trial_dome', known: (s) => s.minutes >= 640 || !!s.flags.ferry_arrived || s.day > 1 },
    { day: 1, at: '18:00', title: 'Welcome supper for the Commons', short: 'Supper', place: 'commons_kitchen', known: (s) => s.location.indexOf('commons') === 0 || s.day > 1 || s.minutes >= 900 },
    { day: 3, at: '14:30', title: 'Club Fair: stalls round the fountain', short: 'Club Fair', place: 'quad', known: (s) => s.day >= 2 },
    { day: 2, at: '07:45', short: 'Ladder board', title: 'Ladder Season 1 opens: the first-years go up on the board', place: 'quad', known: (s) => !!s.flags.placement_done || s.day > 1 },
    { day: 8, at: '07:45', short: 'Ladder sheet', title: 'The first weekly ladder sheet is printed', place: 'quad', note: 'A fresh sheet every Monday.', known: (s) => !!s.flags.placement_done || s.day > 1 },
    { day: (s) => (s.vars && s.vars.tod_day) || null, at: '21:45', title: "Fiona's Truth or Dare", short: 'Truth or Dare', place: 'bonfire_pit', known: (s) => !!s.flags.tod_invited },
    { day: 2, at: '09:00', title: 'Orientation Day: the Chancellor, the staff, the majors, the ladder and the Charter', short: 'Orientation', place: 'lecture_hall', known: (s) => !!s.flags.heard_day2_plan || s.day > 1 },
    { day: 2, at: '11:00', title: 'Orientation tours by dorm, from the fountain', short: 'Campus tours', place: 'quad', known: (s) => !!s.flags.heard_day2_plan || s.day > 1 },
    { day: 2, at: '15:00', title: 'Battle Team: first practice of term (weekdays 3 to 6)', short: 'Battle Team practice', place: 'great_arena', known: (s) => s.day >= 2 },
    { day: 2, at: '16:00', title: 'Town Rally: all first-years, the Market Square in Port Mulligan, four o\'clock sharp', short: 'Town Rally', place: 'w_market', known: (s) => !!(s.flags.rl_notice || s.flags.rl_started) || s.day > 2 },
    { day: 3, at: '08:40', title: 'Classes begin: timetables on the Quad at the first bell', short: 'Classes begin', place: 'quad', known: (s) => s.day >= 2 },
    // 46-isle-challenge.js: Jessicas gravierte Karte (jessica_card); 42-truth-or-dare.js: Pippas Golden Hour (am Feuer verabredet)
    { day: 4, at: '16:00', title: "Tea and a game with Jessica on the Spectral Terrace ('Be punctual.' J. M.)", short: 'Tea with Jessica', place: 'spectral_terrace', known: (s) => !!s.flags.jessica_card_got },
    { day: (s) => (s.flags && s.flags.tod_pippa_golden_hour) ? ((s.vars && s.vars.tod_day) || 3) + 1 : null, at: '18:00', title: "Golden hour with Pippa: she's in it this time", short: 'Golden hour', place: 'commons_beach', known: (s) => !!s.flags.tod_pippa_golden_hour },
    { day: 5, at: '18:00', title: 'Commons Bonfire Mixer: wood at six, fire at a quarter to seven', short: 'Bonfire', place: 'bonfire_pit', known: (s) => s.day >= 4 },
    { day: 6, at: '09:00', title: 'First Town Saturday: carts every hour from the Main Gate, last one back at 21:30', short: 'Town Saturday', place: 'main_gate', known: (s) => s.day >= 5 },
    { day: 6, at: '18:00', title: 'Night Market in Port Mulligan', short: 'Night Market', place: 'night_market', known: (s) => s.day >= 5 },
    { day: 7, at: '14:00', title: 'Beach Day at Driftwood Cove (volleyball at half past two)', short: 'Beach Day', place: 'beach_cove', known: (s) => s.day >= 6 },
    // 54-movie-night.js / 55-first-friday.js: Aushang in der Lounge bzw. Karte unter der Tür (oder von Freya, Saoirse, Tipps gehört)
    { day: 11, at: '19:30', title: 'Movie Night: an old pirate picture (seats from half past seven, film at eight; bring a cushion)', short: 'Movie Night', place: 'student_lounge', note: 'Not every week. Watch the lounge board.', known: (s) => s.day >= 6 && (!!s.flags.mn_flyer || s.day >= 10) },
    { day: 12, at: '20:30', title: "Beach party at Driftwood Cove after the fire, night swim about a quarter past nine ('Bring a cup.' F. Nordlicht, Bungalow 2)", short: 'First Friday', place: 'beach_cove', known: (s) => !!s.flags.ff_card || !!(s.know && s.know.r && s.know.r.freya_x_cove_party != null) },
    // 42c-marit-play.js: Marits Matinee (nur Romance-Route Marit), sobald sie den Termin genannt hat (Probe oder „Not today“ an Tag 18)
    { day: 21, at: '11:15', title: "Marit's play, The Second Storm Cloud: a Sunday matinee in the Little Theater (curtain at noon; the Brooding Stranger is expected backstage at a quarter past eleven)", short: 'Matinee', place: 'theatre', known: (s) => !!(STORY.romance && STORY.romance.route(s) === 'marit') && (!!s.flags.marit_reh_done || (!!s.vars && s.vars.marit_reh_skip === 18)) },
    // 59-arc1-door.js: Sternwarte (Bibel stargazing, visibleFrom 17; Dmitri am Morgen) und Mr. Grieves Verabredung (umb_sunday)
    { day: 24, at: '22:00', title: 'Stargazing Night: the astronomy club opens the old observatory (turns at the telescope until about 23:20; bring a jacket)', short: 'Stargazing', place: 'old_observatory', known: (s) => s.day >= 17 || !!s.flags.umb_star_heard },
    // fnd.js / 55b-friday-draft.js: Friday Night Draft (Plakat in der Sleeve & Binder ab Tag 12, Nathan am Vorabend); danach der jeweils nächste Freitag
    { day: 26, at: '18:30', title: 'Friday Night Draft at the Sleeve & Binder: entry 150 SC, keep all 48 picks (save your coins for it)', short: 'Friday Night Draft', place: 'card_shop', note: 'Every Friday after that.', known: (s) => !!s.flags.fd_notice || !!s.flags.fd_eve || s.day >= 20 },
    { day: (s) => { const F = window.PPFnd; if (!F || s.day < 27) return null; for (let d = s.day; d < s.day + 21; d++) if (F.isFnd(d)) return d; return null; },
      at: (s) => { const F = window.PPFnd; const d = F ? (function () { for (let x = s.day; x < s.day + 21; x++) if (F.isFnd(x)) return x; return s.day; })() : s.day; const m = F ? F.plan(d).sign : 1110; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
      title: 'Friday Night Draft at the Sleeve & Binder (entry 150 SC)', short: 'Friday Night Draft', place: 'card_shop' },
    { day: 28, at: '09:30', title: "Mr. Grieve, at the light, after he has wound the clock ('Ask me then. Ask me straight.')", short: 'Mr. Grieve', place: 'lighthouse', known: (s) => !!s.flags.umb_sunday },
  ];
  for (const d of (window.ppDatesExtra || [])) if (d && DATES.indexOf(d) < 0) DATES.push(d);   // Termine aus Story-Dateien (Quests, 70-quests.js): window.ppDatesExtra
  window.ppDatesExtra = { push: (...ds) => { for (const d of ds) if (d && DATES.indexOf(d) < 0) DATES.push(d); return DATES.length; } };
  window.ppDates = DATES;   // weather.js: zu jedem Termin bleibt es trocken
  const val = (v, s) => (typeof v === 'function' ? v(s) : v);
  const mins = (t) => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; };

  // Nächster bekannter Termin (für die Kopfleiste): heute oder morgen, noch nicht vorbei
  window.ppNextDate = function () {
    if (!S) return null;
    const now = S.day * 1440 + S.minutes;
    const list = DATES.map(d => ({ d, day: val(d.day, S), at: val(d.at, S) })).filter(x => x.day && (!x.d.known || x.d.known(S)) && x.day * 1440 + mins(x.at) > now && x.day <= S.day + 1)
      .sort((a, b) => (a.day * 1440 + mins(a.at)) - (b.day * 1440 + mins(b.at)));
    const x = list[0]; if (!x) return null;
    return { when: (x.day === S.day ? '' : 'tomorrow ') + x.at, what: val(x.d.short, S) || val(x.d.title, S), where: placeName(val(x.d.place, S)) };
  };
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
      h += '<div style="display:flex;gap:10px;' + (past ? 'color:var(--dim)' : '') + '"><b style="font-weight:400;min-width:3.2em;color:' + (past ? 'var(--dim)' : 'var(--gold)') + '">' + esc(x.at) + '</b><span>' + esc(val(x.d.title, S)) + '<br><span class="note">' + esc(placeName(val(x.d.place, S))) + (val(x.d.note, S) ? ' · ' + esc(val(x.d.note, S)) : '') + '</span></span></div>';
    }
    if (!list.length) h += '<div class="note">Nothing yet.</div>';
    showPanel('Calendar', h);
  }
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bCal'; btn.textContent = 'Calendar'; btn.title = 'Dates you know about';
  btn.onclick = openCalendar;
  const mapBtn = $('bMap'); if (mapBtn && mapBtn.parentNode) mapBtn.parentNode.insertBefore(btn, mapBtn.nextSibling);
  window.openCalendar = openCalendar;
})();
