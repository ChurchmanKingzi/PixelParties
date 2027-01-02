// Brücke zum eigentlichen Spiel (nur in der Spielfassung unter public/academy/, eingebettet als iframe im Bildschirm „academy“
// von public/app-academy.jsx). Läuft NACH _tail.html und cards-ui.js und benutzt deren Namen (S, io, W, MUSIC, DATA, say,
// sfx, met, aliasName, esc, $, startMusic, curMusic, musicEl).
//   Duelle:  io.duel schickt Rowans aktuelles Deck an das Spiel; der Server spielt eine echte Partie gegen
//            public/campaign/decks/academy_<figur>.txt und meldet Sieg oder Niederlage zurück. Rowans Kartenrückseite ist die in
//            „Pockets“ gewählte Academy-Sleeve (S.sleeve, nur gesammelte; sonst die Standardrückseite, nie die des Accounts).
//            Ausnahmen je Duell-Schritt: deckOverride (Rowan spielt ein Deck außerhalb seiner Sammlung), deckId (anderes Gegnerdeck
//            als academy_<figur>.txt), swap (Swap Night: die Figur spielt Rowans Deck) und opponentDeckOverride (das Gegnerdeck
//            AUSDRÜCKLICH, Form wie S.deck; geht vor deckId und swap; server.js spielt es wie bei swap statt der Deckdatei, nach
//            derselben Prüfung wie das Spielerdeck). Town Rally (97a-rally-shop.js): Station „draft“ – Mika spielt ihr Draft-Deck,
//            Station „swap“ – Josie spielt Rowans RALLYE-Deck. Dazu checkDeck() (Liste der Probleme; ersetzt PPCards.problems,
//            z. B. RL.problems gegen die Rallye-Box) und fixDeck() (async, öffnet den passenden Deck-Builder statt des normalen).
//            Ohne checkDeck prüft PPCards.rules ein opponentDeckOverride. Gedraftete Decks (beide Seiten) tragen `drafted: true`.
//            Kommt ein Duell nicht zustande (Deck abgelehnt, Server voll) oder ist sein Raum weg (über 3 Minuten ohne Verbindung,
//            Neustart des Servers), ist das KEINE Niederlage: io.duel bietet an, es noch einmal zu spielen. Nur wer ausdrücklich aufgibt,
//            verliert; Szenen mit eigenem Zweig dafür (checkDeck) bekommen dann io.duelError (sonst null) und werten nichts.
//            Sprüche im Duell (step.lines oder die der Figur aus academy-lines.json) sind mit „Rowan“/„Vance“ geschrieben; playerFirst/
//            playerLast gehen mit, server.js (academyNameSwap) setzt den gewählten Namen ein wie sub() in den Szenen.
//            Ergebnis im Detail: io.lastDuel = { duel, won, turns, goal, goalMet } (turns = Rowans begonnene eigene Züge).
//   Single Hero: ein Duell-Schritt mit `singleHero: true` spielt NUR den mittleren Hero beider Seiten (die äußeren Hero-, Ability-, Support- und
//            Surprise-Zonen existieren nicht; Bannliste und Regeln: public/single-hero.js). Enthält Rowans Deck oder das Gegnerdeck eine
//            gebannte Karte (Hand of Death, Eraser Beam …), startet das Duell nicht: io.duelError nennt die Karten. Prüfen vorab:
//            `window.SingleHero.bannedInDeck(deck)` (Deckform { mainDeck, potionDeck, sideDeck, heroes:[{ hero, ability1, ability2 }] }).
//   Duellziel (Renn- und Ausdauerduelle; zuerst Town Rally 97e-rally-harbor.js, später auch in der Stadt nutzbar): ein Duell-Schritt mit
//            `goal: { winBy: X }` (Rennen: gewinnen bis zum ENDE des X. eigenen Zugs — egal wer anfängt, Rowan hat genau X eigene Züge;
//            beginnt danach irgendein Zug, beendet der Server die Partie als verfehlt) oder `goal: { survive: N }` (Durchhalten: Rowan
//            steht noch, wenn sein N+1. Zug beginnen würde; der Server beendet die Partie dann als geschafft, ohne Sieg-Folgen und ohne
//            Statistik, server.js academyGoalWrap). Optional bei beiden: `foe: { extraAction: true, first: true }` — der Gegner hat in
//            JEDER Action Phase eine Zusatz-Action (Engine `_zusatzActionJePhase`, steht im Action Log) bzw. beginnt die Partie, außer
//            Rowan hat einen Effekt, der ihn anfangen lässt (drinkFx.first, server.js academyFirstPlayer). Die Rundenanzeige im Duell
//            zeigt das Ziel („WIN BY 3/8“, „HOLD 3/6“, mit foe.extraAction darunter „FOE 2 ACT“). Die Szene sagt die Regeln vorher an. Mit
//            `goal` heißen onWin/onLose/gotoWin/gotoLose/reward/mustWin „Ziel erreicht“ bzw. „Ziel verfehlt“ (_head.html), s.duels[duel]
//            ebenso ('won'/'lost'); ein Sieg nach Zug X zählt beim Rennen als verfehlt. Details für den Szenentext: io.lastDuel.
//   Skill Test: io.skillTest({ id, seats: [{ id, name }], avatar, simplified, ranked: false }) (Kartenclub 96-church.js, Rallye-Station
//            97d-rally-kids.js) spielt eine echte Partie im Modus „Skill Test“: Rowan gegen EINEN CPU-Sitz mit dem Namen eines Kindes
//            (server.js start_campaign_skilltest, ohne Wertung). Immer 1 gegen 1 (Spielgestalter 7.12.2026: mehr als zwei Spieler
//            funktionieren in der Academy von der Bedienung her nicht); weitere Sitze werden verworfen. avatar: Figuren-id für das Bild
//            im Übergang (Standard Dorrit). Antwort { placement, winner, places, rounds } (placement = Rowans Platz 1 oder 2,
//            winner/places mit den Sitz-ids, Rowan = 'rowan') oder null bei Abbruch/Fehler.
//   Musik:   läuft über die Musiksteuerung des Spiels (gleiche Lautstärke wie überall), nicht über ein eigenes Audio-Element.
//            Der Ton-Knopf schaltet die Stummschaltung des Spiels (sound/sound_state), keinen eigenen Schalter.
//   Deckbau: „Cards“ öffnet den Deck-Builder des Spiels im Kampagnen-Modus (public/app-deckbuilder.jsx, ppAcadDeckApi):
//            Karten nur aus Rowans Sammlung (S.owned, je Seltenheit), mehrere Decks, aber nur Kampagnen-Decks (S.decks,
//            cards-ui.js); jede Speicherung kommt als deck_saved (keep) mit allen Decks zurück, das gespielte wird S.deck.
//            Eine eigene Sammlungsansicht gibt es nicht mehr: die Galerie des Editors zeigt alle Karten samt Rarities (die
//            Rarity-Wahl der Galerie liegt als S.galleryRar im Spielstand, getrennt vom Konto), Booster öffnet „Pockets“.
//   Spielstand: am Pixel-Parties-Account (Server-Tabelle academy_progress), laufendes Spiel und 6 Speicherplätze. Beim Start
//            gewinnt der neuere Stand (Account oder Browser); danach wird gebündelt gespeichert (2,5 s nach der letzten
//            Änderung, sofort vor Duellen und beim Verlassen). Zum Sparen verdichtet: Notizen werden zu Kennungen
//            ('~' + Hash ihres Texts, aufgelöst über alle NOTE-Schritte der Szenen), das Zuneigungs-Protokoll behält je
//            Figur die letzten 6 Einträge (mehr zeigt das People-Fenster nicht). Der Server packt zusätzlich mit zlib.
//   Verlassen: Knopf „Leave“ in der Kopfleiste führt zurück ins Hauptmenü des Spiels.
(function () {
  'use strict';
  if (!new URLSearchParams(location.search).has('game')) return;   // nur im Spiel (iframe mit ?game=1); sonst alles wie im Artefakt
  const ORIGIN = location.origin;
  const send = (m) => { try { window.parent.postMessage(Object.assign({ pp: 'academy-frame' }, m), ORIGIN); } catch (e) {} };
  document.documentElement.classList.add('in-game');

  // ── Musik ──
  const trackOf = (key) => { const f = MUSIC[key]; const m = f && /bgm_([a-z0-9_-]+)\.ogg$/i.exec(f); return m ? m[1] : null; };
  startMusic = function (key) {   // eslint-disable-line no-global-assign
    try { if (musicEl) { musicEl.pause(); musicEl = null; } } catch (e) {}
    send({ type: 'music', track: trackOf(key) });
  };
  window.ppAcademyFxSend = (o) => send(Object.assign({ type: 'music_fx' }, o));   // Lautstärke/Tempo/Effekt der Musik im Hauptfenster (Karten-Ereignisse)
  const resendMusic = () => send({ type: 'music', track: trackOf(curMusic) });
  // ── Ton-Knopf = Stummschaltung des Spiels ──
  // Die Musik läuft über das Spiel; ein eigener Schalter hier wusste nichts davon: War sie im Hauptmenü stumm, zeigte der Knopf
  // „On“ und konnte sie nie wieder einschalten. Jetzt fragt die Academy beim Start den Zustand des Spiels ab (sound_state) und
  // schaltet über das Spiel um (public/app-academy.jsx, acadSetSound).
  const showSound = () => { try { localStorage.setItem(KEY + '_snd', audioOn ? '1' : '0'); } catch (e) {} const b = $('bSnd'); if (b) b.textContent = audioOn ? '♪ On' : '♪ Off'; };
  toggleSound = function () {   // eslint-disable-line no-global-assign
    audioOn = !audioOn; showSound();
    send({ type: 'sound', on: audioOn });
  };
  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN || !e.data || e.data.pp !== 'academy' || e.data.type !== 'sound_state') return;
    audioOn = !!e.data.on; showSound();
  });
  send({ type: 'sound_request' });
  // Klänge über das Spiel (gleiche Lautstärke; Fanfaren dämpfen dort die Musik). Direkt nach einem Duell hat das Spielfeld
  // die Sieges-/Niederlagen-Fanfare schon gespielt: die Szene spielt sie dann nicht noch einmal.
  let duelEndedAt = 0;
  // o (optional): { rate, delay } – umgefärbter Klang (z. B. die Glocke von St. Brannoc's, 96-church.js: pull_note tief, mehrere Schläge)
  sfx = function (name, vol, o) {   // eslint-disable-line no-global-assign
    if (!name || !audioOn) return;
    if ((name === 'victory' || name === 'defeat') && Date.now() - duelEndedAt < 15000) return;
    const m = { type: 'sfx', name, vol: vol == null ? 0.45 : vol };
    if (o && o.rate) m.rate = o.rate; if (o && o.delay) m.delay = o.delay;
    send(m);
  };

  // ── Spielstand verdichten / entpacken ──
  const KEY_AT = KEY + '_at', slotKey = (n) => KEY + '_slot' + n;
  let NOTE_ID = null, NOTE_TXT = null;
  const fnv = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return (h >>> 0).toString(36); };
  function noteTable() {
    if (NOTE_ID) return;
    NOTE_ID = new Map(); NOTE_TXT = new Map();
    const bad = new Set(), seen = new Set();
    const walk = (o) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      if (Array.isArray(o._h) && o._h[0] === 'note' && typeof o._h[2] === 'string') {
        const t = o._h[2], id = '~' + fnv(t);
        if (NOTE_TXT.has(id) && NOTE_TXT.get(id) !== t) bad.add(id); else NOTE_TXT.set(id, t);
      }
      for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v); }
    };
    walk(STORY);
    for (const id of bad) NOTE_TXT.delete(id);   // Kollision: diese Texte bleiben ausgeschrieben
    for (const [id, t] of NOTE_TXT) NOTE_ID.set(t, id);
  }
  function compact(st) {
    if (!st) return st;
    noteTable();
    const c = JSON.parse(JSON.stringify(st));
    if (c.notes) for (const k of Object.keys(c.notes)) c.notes[k] = (c.notes[k] || []).map(t => NOTE_ID.get(t) || t);
    if (Array.isArray(c.affLog)) {
      const per = {}, out = [];
      for (let i = c.affLog.length - 1; i >= 0; i--) { const a = c.affLog[i]; per[a && a.id] = (per[a && a.id] || 0) + 1; if (per[a && a.id] <= 6) out.push(a); }
      c.affLog = out.reverse();
    }
    return c;
  }
  function expand(st) {
    if (!st) return st;
    noteTable();
    if (st.notes) for (const k of Object.keys(st.notes)) st.notes[k] = (st.notes[k] || []).map(t => (typeof t === 'string' && t[0] === '~') ? NOTE_TXT.get(t) : t).filter(Boolean);
    return st;
  }

  // ── Nachrichten vom Spiel ──
  let waiter = null, deckWaiter = null, custom = null, draftH = null;
  const asks = {};
  const ask = (msg, reply, ms) => new Promise((res, rej) => { asks[reply] = res; send(msg); setTimeout(() => { if (asks[reply] === res) { delete asks[reply]; rej(new Error('timeout')); } }, ms); });
  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN || !e.data || e.data.pp !== 'academy') return;
    const m = e.data;
    if (asks[m.type]) { const r = asks[m.type]; delete asks[m.type]; r(m); return; }
    if (m.type === 'draft_pick' || m.type === 'draft_ready' || m.type === 'draft_closed') {
      const h = draftH; if (!h) return;
      if (m.type === 'draft_closed') { draftH = null; if (h.close) h.close(); }
      else if (m.type === 'draft_pick' && typeof m.name === 'string' && h.pick) h.pick(m.name);
      else if (m.type === 'draft_ready' && m.deck && typeof m.deck === 'object' && h.ready) h.ready(m.deck);
      return;
    }
    if ((m.type === 'duel_result' || m.type === 'puzzle_result' || m.type === 'skilltest_result') && waiter) { const w = waiter; waiter = null; w(m); }
    else if ((m.type === 'deck_saved' || m.type === 'deck_closed') && custom) {
      // Eigener Deckbau (io.editCustomDeck, z. B. das Draft-Deck des Friday Night Draft): nicht in S.decks, nur an den Aufrufer
      if (m.type === 'deck_saved' && Array.isArray(m.decks)) custom.last = m.decks.find(d => d && d.id === m.activeId) || m.decks[0] || custom.last;
      if (m.type === 'deck_saved' && m.keep) return;
      const c = custom; custom = null; c.res(c.last);
    }
    else if (m.type === 'rar_pref') {
      // Rarity-Wahl der Galerie im Deck-Editor ({ Karte: rarity }): gehört zum Spielstand der Kampagne, nicht zum Konto.
      const p = {};
      if (m.prefs && typeof m.prefs === 'object') for (const [k, v] of Object.entries(m.prefs)) if (typeof v === 'string' && v.length < 20) p[k] = v;
      mutate(st => { st.galleryRar = p; });
    }
    else if (m.type === 'deck_saved' || m.type === 'deck_closed') {
      // Deck-Builder des Spiels (Kampagnen-Modus): jede Speicherung bringt alle Kampagnen-Decks und das gespielte (keep: der
      // Editor bleibt offen). Ohne decks: der schlichte Editor einer älteren Spielfassung (ein Deck, Listen von Namen).
      if (m.type === 'deck_saved' && Array.isArray(m.decks) && window.PPCards && window.PPCards.setDecks) {
        window.PPCards.setDecks(m.decks, m.activeId);
        try { toast('up', 'Deck saved', esc((S.deck && S.deck.name) || '')); } catch (er) {}
      } else if (m.type === 'deck_saved' && m.deck) {
        const count = (list) => { const o = {}; for (const n of list || []) o[n] = (o[n] || 0) + 1; return o; };
        mutate(st => { st.deck = { id: (st.deck && st.deck.id) || 'd1', name: (st.deck && st.deck.name) || m.deck.name || 'Dexter', heroes: (m.deck.heroes || []).map(h => h && h.hero).filter(Boolean), main: count(m.deck.mainDeck), potions: count(m.deck.potionDeck) }; if (window.PPCards && window.PPCards.syncDecks) window.PPCards.syncDecks(); });
        try { toast('up', 'Deck saved', ''); } catch (er) {}
      }
      if (m.type === 'deck_saved' && m.keep) return;
      const w = deckWaiter; deckWaiter = null;
      if (w) w();
    }
  });

  // ── Deckbau im Editor des Spiels ──
  async function gameEditor() {
    if (!S) return;
    // Während der Town Rally ersetzen Rallye-Deck und Rallye-Sammlung das eigene Deck und die Sammlung (97-rally.js RL.edit)
    try { const RL = STORY.rally; if (RL && RL.live && RL.live(S) && RL.edit) { await RL.edit(); return; } } catch (e) { console.warn('[Rallye] Deck', e); }
    if (window.PPCards) { try { await window.PPCards.load(); window.PPCards.ensure(); } catch (e) {} }
    const d = S.deck || { heroes: [], main: {}, potions: {} };
    const list = (o) => { const out = []; for (const [n, k] of Object.entries(o || {})) for (let i = 0; i < k; i++) out.push(n); return out; };
    const collection = {};
    for (const [n, byR] of Object.entries(S.owned || {})) collection[n] = Object.values(byR).reduce((a, k) => a + k, 0);
    try { unlockAudio(); } catch (e) {}
    // decks/activeId/owned: Deck-Builder des Spiels (alle Kampagnen-Decks, Sammlung je Seltenheit); deck/collection: für eine
    // ältere Spielfassung mit dem schlichten Editor.
    const decks = window.PPCards && window.PPCards.decks ? window.PPCards.decks() : [];
    await new Promise(res => { deckWaiter = res; send({ type: 'deck_edit', decks, activeId: d.id || null, owned: JSON.parse(JSON.stringify(S.owned || {})), rarPref: JSON.parse(JSON.stringify(S.galleryRar || {})), deck: { name: d.name, heroes: d.heroes || [], mainDeck: list(d.main), potionDeck: list(d.potions) }, collection }); });
  }
  // Deckbau mit eigener Sammlung (owned: { Karte: { Seltenheit: n } }) und genau einem Deck, ohne S.decks anzufassen. Liefert das
  // zuletzt gespeicherte Deck (Form wie S.decks) oder null, wenn nichts gespeichert wurde.
  io.editCustomDeck = (deck, owned) => new Promise(res => {
    try { unlockAudio(); } catch (e) {}
    custom = { last: null, res };
    send({ type: 'deck_edit', decks: [JSON.parse(JSON.stringify(deck))], activeId: deck.id, owned: JSON.parse(JSON.stringify(owned || {})), rarPref: {}, deck: { name: deck.name, heroes: deck.heroes || [], mainDeck: [], potionDeck: [] }, collection: {} });
  });
  // Draft-Screen des Spiels (Town Rally 97a-rally-shop.js): open(handlers { pick(name), ready(deck), close() }) meldet die Antworten an,
  // show(view) zeigt { mode:'pick', draft, talk, note } bzw. { mode:'build', build, talk, note, problems }, end() schließt ihn.
  io.draftScreen = {
    open: (h) => { draftH = h || null; try { unlockAudio(); } catch (e) {} },
    show: (view) => send(Object.assign({ type: 'draft_view' }, JSON.parse(JSON.stringify(view || {})))),
    end: () => { draftH = null; send({ type: 'draft_end' }); },
  };
  // Escape im Deck-Builder: Der Builder liegt im Fenster des Spiels, der Fokus bleibt aber oft im iframe der Academy (dort wurde
  // „Cards“ angeklickt). Solange ein Deckbau offen ist, geht Escape deshalb an das Spiel (app-academy.jsx: deck_key) statt an die Academy.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || (!deckWaiter && !custom)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    send({ type: 'deck_key', key: 'Escape' });
  }, true);
  const deckBtn = $('bDeck'); if (deckBtn) deckBtn.onclick = () => { gameEditor(); };
  window.deckPanel = () => { gameEditor(); };
  const deckForServer = (over, drafted) => {
    const d = over || S.deck || {};
    return { name: d.name || 'Dexter', heroes: (d.heroes || []).slice(0, 3), main: Object.assign({}, d.main || {}), potions: Object.assign({}, d.potions || {}), rar: d.rar && typeof d.rar === 'object' ? JSON.parse(JSON.stringify(d.rar)) : null, drafted: drafted === true };
  };
  // Prüfung eines ausdrücklich übergebenen Gegnerdecks (step.opponentDeckOverride ohne checkDeck)
  const basicProblems = (d, drafted) => {
    const pr = window.PPCards && window.PPCards.rules && window.PPCards.rules(d, { drafted: drafted === true }); if (pr) return pr;
    const sum = (o) => Object.values(o || {}).reduce((a, k) => a + (Number(k) || 0), 0), out = [];
    if (!d || (d.heroes || []).length !== 3) out.push('The opposing deck needs exactly 3 Heroes.');
    if (!d || sum(d.main) !== 60) out.push('The opposing deck needs exactly 60 cards (' + (d ? sum(d.main) : 0) + '/60).');
    return out;
  };
  const shownName = (id, step) => met(id) ? ((S.names && S.names[id]) || step.opponentName || id) : (aliasName(id) || step.opponentName || 'Opponent');
  const avatarOf = (id) => (DATA.px || []).indexOf(id) >= 0 ? '/academy/assets/sprites/' + id + '.png' : '/academy/assets/portraits/' + id + '.png';

  // Kampffeld im Duell (Spiel: public/app-fx-55.jsx `PP_BF_KAMPAGNE`): folgt dem Bild der Szene, in der das Duell beginnt; ein Duell-Schritt
  // kann es mit `arena: "<id>"` selbst festlegen. Nicht aufgeführte Bilder (Lounges, Cafés, Bar, Küchen, Laden …: dort wird am Tisch gespielt) → Duell-Tisch (Standard des Spiels).
  const ARENA_FUER_BG = {
    schiffsdeck: ['ferry_deck', 'ferry_stern', 'ferry_bridge', 'ferry_dock', 'harbor', 'boathouse', 'fish_market', 'lighthouse'],
    stranddecke: ['commons_beach', 'commons_shore', 'beach_cove', 'north_shore', 'tide_pools', 'islet', 'reef', 'sea_cave'],
    lagerfeuer: ['bonfire_pit', 'campsite'],
    holoarena: ['great_arena', 'trial_dome', 'trial_domes_plaza', 'duel_terraces', 'broadcast_studio', 'arcade', 'design_lab'],
    bettdecke: ['umbra_room9', 'rare_room', 'spectral_suite', 'infirmary_ward', 'infirmary'],
    rasen: ['quad', 'orchard', 'workshops_green', 'rare_hall_green', 'campus_south_walk', 'festival_grounds', 'hollow_field', 'ruins_field',
      'jungle_trail', 'rope_bridge', 'waterfall', 'cliff_path', 'headland', 'main_gate', 'night_path', 'observatory_path', 'rooftop_garden', 'greenhouse'],
    heissequelle: ['hot_springs', 'spa'],
    schwimmbad: ['pool', 'spectral_terrace'],
    vulkan: ['volcano_rim', 'crater', 'lava_tubes'],
    gewoelbe: ['mosaic_vault', 'vault_antechamber', 'summit_shrine', 'ruin_gate'],
    schreibtisch: ['library', 'card_archive', 'card_shop', 'chancellor_office', 'council_room', 'old_observatory', 'pawn_shop'],
    klassenzimmer: ['classroom', 'lecture_hall', 'faculty_wing', 'job_board'],
    werkstatt: ['chuck_workshop', 'maintenance_tunnels', 'old_print_works', 'print_works_yard', 'radio_hut', 'radio_tower', 'store_shed',
      'clock_tower', 'lighthouse_lamp_room'],
    pflaster: ['main_street', 'night_market'],
    buehne: ['theatre', 'gala_ballroom'],
    teppich: ['commons_room', 'umbra_common_room', 'rare_common_room', 'student_lounge', 'inn', 'keeper_cottage', 'umbra_hall', 'umbra_stairs',
      'umbra_house', 'rare_lobby', 'spectral_lobby', 'boutique', 'commons_laundry'],
    dojo: ['gym'],
  };
  const arenaFuer = (step) => {
    if (step && step.arena) return step.arena;
    // Erst das gezeigte Szenenbild, dann das Bild des Orts (ein Sonderbild wie „@…“ soll den Ort nicht verdecken)
    let bilder = []; try { bilder = [typeof curBg !== 'undefined' ? curBg : null, (W.locations[S.location] || {}).background]; } catch (e) {}
    for (const bg of bilder) if (bg) for (const id of Object.keys(ARENA_FUER_BG)) if (ARENA_FUER_BG[id].indexOf(bg) >= 0) return id;
    return 'dueltisch';
  };

  io.duel = async (step) => {
    const id = step.opponent || step.duel;
    if (window.PPCards) { try { await window.PPCards.load(); window.PPCards.ensure(); } catch (e) {} }
    // step.deckOverride: ein Deck außerhalb der Sammlung (Friday Night Draft; der Aufrufer prüft es selbst), step.deckId: das Gegnerdeck
    // (academy_<deckId>.txt) statt dem der Figur, step.lines: eigene Sprüche ({ greeting, victory, defeat, heroKilled }), step.up: Rarities des Gegnerdecks.
    // step.swap (Swap Night, 96-lanes.js): Rowan spielt step.deckOverride (das Deck der Figur), die Figur spielt Rowans Deck (opponentDeck) – das muss legal sein
    // step.opponentDeckOverride / checkDeck / fixDeck: siehe Kopf (Town Rally). Getter werden erst beim Senden gelesen (nach fixDeck).
    io.duelError = null;
    const hasOpp = () => { try { return !!step.opponentDeckOverride; } catch (e) { return false; } };
    let check = null, fix = null;
    if (typeof step.checkDeck === 'function') { check = () => { try { return step.checkDeck() || []; } catch (e) { return ['The deck could not be checked.']; } }; fix = typeof step.fixDeck === 'function' ? step.fixDeck : null; }
    else if (hasOpp()) check = () => basicProblems(step.opponentDeckOverride, step.drafted);
    else if (window.PPCards && (!step.deckOverride || step.swap)) { check = () => window.PPCards.problems(); fix = gameEditor; }
    // Von der Karte aus gestartet (Friday Night Draft läuft im Overlay): dort ist die Textbox unsichtbar, zum Fragen kurz in die Gesprächsansicht
    let fromMap = false;
    const front = () => { if (typeof view !== 'undefined' && view === 'map') { fromMap = true; setView('conv'); } };
    const back = () => { if (fromMap) { fromMap = false; setView('map'); } };
    const ask = async (list) => list[await choose({ options: list.map(([, text]) => ({ text })) })][0];
    const QUIT = ['quit', step.checkDeck ? 'Leave it for now.' : 'Forfeit the duel.'];   // nur wer das wählt, hat verloren (checkDeck: die Szene wertet es gar nicht)
    const ready = async () => {
      for (let n = 0; ; n++) {
        const probs = check ? check() : [];
        if (!probs.length) return true;
        front();
        await say({ text: 'Your deck is not legal yet: ' + probs.slice(0, 2).join(' ') + ' Fix it before the duel.' });
        if (n && await ask([['fix', fix ? 'Back to the deck builder.' : 'Check again.'], QUIT]) === 'quit') { io.duelError = step.checkDeck ? 'deck' : null; return false; }
        if (fix) { try { await fix(); } catch (e) {} }
      }
    };
    if (!await ready()) { back(); return false; }
    // Skill: einmal vor dem Duell festgelegt; Scouting Report (Magnus) fragt hier nach der Karte, deren Kopien zur Hälfte gemillt werden
    const skillFx = skillFor(step, hasOpp());
    if (skillFx && skillFx.id === 'magnus' && STORY.skills.scout) { try { const c = await STORY.skills.scout(step.deckId || id, shownName(id, step)); if (c) skillFx.card = c; } catch (e) {} }
    const playOnce = async () => {
      back();
      $('spk').hidden = false; $('spk').textContent = 'DUEL'; $('txt').className = '';
      $('txt').innerHTML = 'Duel vs. <strong>' + esc(shownName(id, step)) + '</strong>…';
      $('choices').innerHTML = ''; $('more').hidden = true;
      window.ppDuelOn = true;   // weather.js: kein Regenrauschen unter dem Duell
      const r = await new Promise(res => {
        waiter = res;
        flush();
        let me = null; try { me = window.playerSprite ? window.playerSprite(1).toDataURL('image/png') : null; } catch (e) {}
        const pv = (S.vars && S.vars.pn) || 'Dexter', pl = (S.vars && S.vars.pl) || 'Firstdraw';
        // opponentUp: Karten, die Rowan der Figur in höherer Seltenheit geschenkt hat (S.npcDeckUp, 49-card-gifts.js); der Server ersetzt
        // damit im Gegnerdeck je eine niedrigere Kopie (server.js, academyOpponentRarities).
        const up = step.up || (S.npcDeckUp && S.npcDeckUp[id]) || null;
        send({ type: 'duel', duelId: step.duel, opponent: step.deckId || id, lines: step.lines || null, goal: goalOf(step), opponentName: shownName(id, step), avatar: avatarOf(id), deck: deckForServer(step.deckOverride, step.drafted), opponentDeck: hasOpp() ? deckForServer(step.opponentDeckOverride, step.drafted) : step.swap ? deckForServer() : null, playerName: pv + ' ' + pl, playerFirst: pv, playerLast: pl, playerAvatar: me, opponentUp: up ? JSON.parse(JSON.stringify(up)) : null, arena: arenaFuer(step), sleeve: (window.PPSleeveBox && window.PPSleeveBox.current()) || null, drinkFx: (window.PPDrinks && window.PPDrinks.duelFx()) || null, skillFx, singleHero: step.singleHero === true, tutorial: typeof step.tutorial === 'string' ? step.tutorial : null });
      });
      duelEndedAt = Date.now(); window.ppDuelOn = false;
      resendMusic();
      return r;
    };
    let result;
    for (;;) {
      result = await playOnce();
      io.duelError = result.error || null;
      if (!result.error) break;
      front();
      await say({ text: result.lost ? 'The connection was lost, and the duel with it. It does not count.' : 'The duel could not start: ' + result.error });
      const was = await ask([['again', result.lost ? 'Play it again.' : 'Try again.'], ...(fix ? [['fix', 'Change the deck first.']] : []), QUIT]);
      if (was === 'fix') { try { await fix(); } catch (e) {} }
      if (was !== 'quit' && await ready()) continue;
      if (!step.checkDeck) { io.duelError = null; result = { won: false, reason: 'forfeit' }; }
      break;
    }
    back();
    // Ziel (step.goal): ältere Spielfassung ohne goalMet → aus Sieg und Zugzahl ableiten (Durchhalten dann nur bei Sieg)
    const goal = goalOf(step), turns = Number.isFinite(result.turns) ? result.turns : null;
    const goalMet = !goal ? null : result.goalMet != null ? !!result.goalMet : (!!result.won && (!goal.winBy || turns == null || turns <= goal.winBy));
    io.lastDuel = { duel: step.duel, won: !!result.won, turns, goal, goalMet, reason: result.reason || null, error: result.error || null };
    return !!result.won;
  };
  // Skill (skills.js, STORY.skills): nur in Duellen nach den normalen Regeln (QUESTS.md „Wo Skills gelten“) — nicht mit eigenem Deck für Rowan
  // (Friday Night Draft, Deck-Tausch: deckOverride/swap), nicht mit vorgegebenem Gegnerdeck aus Rowans Sammlung (opponentDeckOverride), nicht
  // in Ziel-Duellen (goal), nicht während der Town Rally und nicht, wenn ein Duell es ausdrücklich ausschließt (step.noSkill: Sonderregeln).
  const skillFor = (step, opp) => {
    try {
      if (!STORY.skills || step.noSkill || step.deckOverride || step.swap || opp || goalOf(step)) return null;
      if (STORY.rally && STORY.rally.live && STORY.rally.live(S)) return null;
      return STORY.skills.duelFx();
    } catch (e) { return null; }
  };
  // Ziel eines Duell-Schritts: { winBy: X } oder { survive: N } (ganze Zahlen 1–40), optional mit foe { extraAction, first }, sonst null
  const goalOf = (step) => { const g = step && step.goal, n = (v) => { const k = Math.floor(Number(v)); return k >= 1 && k <= 40 ? k : null; };
    const out = !g ? null : n(g.winBy) ? { winBy: n(g.winBy) } : n(g.survive) ? { survive: n(g.survive) } : null;
    const f = out && g.foe, foe = {};
    if (f && f.extraAction === true) foe.extraAction = true;
    if (f && f.first === true) foe.first = true;
    if (out && Object.keys(foe).length) out.foe = foe;
    return out; };

  // ── Skill-Test-Runde (Kartenclub 96-church.js, Rallye 97d-rally-kids.js): echte Partie im Modus „Skill Test“, 1 gegen 1 ──
  // o: { id, seats: [{ id, name }], avatar, simplified, ranked } — ranked ist hier immer aus (die Runde zählt nirgends). Nur der erste
  // Sitz zählt (immer zwei Spieler: Rowan und ein Kind). Der Spielstand wird vorher gesichert (flush), wie vor einem Duell.
  // Beim ERSTEN Skill Test der Kampagne erklärt ein neutraler Text (ohne Sprecher) das Format, sobald der Setup-Screen offen ist
  // (app-academy.jsx, Feld explain; das normale Tutorial erklärt Skill Test nicht). Danach S.flags.st_format.
  const ST_EXPLAIN = [
    ["No decks", "Each player gets 18 random cards and builds a board from them."],
    ["Setup", "Place Heroes, Abilities and Creatures wherever you like: no Levels needed, no costs. Every Ability counts as Level 3. Cards you don't place stay in your hand for the fight."],
    ["Recycler", "Throw in cards you don't want: +4 Gold for each, and every second card brings a random new one. Whoever recycled the most goes first."],
    ["Ready", "Press Ready when your board is done."],
    ["The fight", "The game is played in Rounds. On your turn, ONE Hero or Creature does ONE thing, then it's the other player's turn. When nobody can act anymore, the Round ends and everyone is fresh again. The last player with a Hero standing wins."],
  ];
  io.skillTest = async (o) => {
    o = o || {};
    let explain = null; try { if (!(S.flags && S.flags.st_format)) { explain = ST_EXPLAIN; S.flags = S.flags || {}; S.flags.st_format = true; } } catch (e) {}
    const seats = (Array.isArray(o.seats) ? o.seats : []).slice(0, 1).map(x => ({ id: String((x && x.id) || ''), name: String((x && x.name) || '') }));
    if (!seats.length) return null;
    $('spk').hidden = false; $('spk').textContent = 'SKILL TEST'; $('txt').className = '';
    $('txt').innerHTML = 'A round of Skill Test with <strong>' + seats.map(x => esc(x.name)).join(', ') + '</strong>…';
    $('choices').innerHTML = ''; $('more').hidden = true;
    window.ppDuelOn = true;   // weather.js: kein Regenrauschen unter der Runde
    const result = await new Promise(res => {
      waiter = res;
      flush();
      let me = null; try { me = window.playerSprite ? window.playerSprite(1).toDataURL('image/png') : null; } catch (e) {}
      const pv = (S.vars && S.vars.pn) || 'Dexter', pl = (S.vars && S.vars.pl) || 'Firstdraw';
      send({ type: 'skilltest', stId: String(o.id || 'club'), seats, explain, simplified: o.simplified !== false, ranked: false, playerName: pv + ' ' + pl, playerAvatar: me,
        avatar: avatarOf(/^[a-z0-9_]{1,24}$/.test(String(o.avatar || '')) ? o.avatar : (seats[0].id || 'dorrit')), sleeve: (window.PPSleeveBox && window.PPSleeveBox.current()) || null });
    });
    duelEndedAt = Date.now(); window.ppDuelOn = false;
    resendMusic();
    if (result.lost) await say({ text: 'The connection was lost, and the round with it. It does not count.' });
    else if (result.error && result.error !== 'closed') await say({ text: 'The round could not start: ' + result.error });
    const n = Number(result.placement);
    return n >= 1 ? { placement: n, winner: result.winner || null, places: result.places || null, rounds: result.rounds || 0 } : null;
  };

  // ── Rätsel-Automaten (Coin-Op Cove, arcade.js): ein Puzzle aus data/academy-puzzles/<id>.json im Spiel lösen ──
  // Antwort { solved, error }; der Server zahlt nichts aus (Gus zahlt in der Academy).
  io.puzzle = async (id) => {
    window.ppDuelOn = true;
    const result = await new Promise(res => {
      waiter = res; flush();
      let me = null; try { me = window.playerSprite ? window.playerSprite(1).toDataURL('image/png') : null; } catch (e) {}
      const pv = (S.vars && S.vars.pn) || 'Dexter', pl = (S.vars && S.vars.pl) || 'Firstdraw';
      send({ type: 'puzzle', puzzleId: String(id), playerName: pv + ' ' + pl, playerAvatar: me });
    });
    duelEndedAt = Date.now(); window.ppDuelOn = false;
    resendMusic();
    return { solved: !!result.solved, error: result.error || null };
  };

  // ── Speichern am Account ──
  let saveT = null;
  const localAt = () => Number(localStorage.getItem(KEY_AT)) || 0;
  function flush() { clearTimeout(saveT); saveT = null; if (typeof EDTEST !== 'undefined' && EDTEST) return; if (S && S.v === 3) send({ type: 'save', state: compact(window.ppSaveState ? window.ppSaveState() : S), at: localAt() || Date.now() }); }
  const TEST = typeof EDTEST !== 'undefined' && !!EDTEST;   // Test aus dem Karten-Editor: nichts geht an den Account
  window.ppAcademyHooks = TEST ? { saved() {}, slot() {}, loaded() {} } : {
    saved() { clearTimeout(saveT); saveT = setTimeout(flush, 2500); },
    slot(n, entry) { send({ type: 'slot', n, entry: entry ? { at: entry.at, state: compact(entry.state) } : null }); },
    loaded(st) { clearTimeout(saveT); saveT = null; send({ type: 'save', state: compact(st), at: Date.now() }); },
  };
  window.addEventListener('pagehide', () => { if (saveT) flush(); });

  // Start: Stand am Account mit dem Browser abgleichen (neuer gewinnt), dann gibt _tail.html den Start frei.
  (async () => {
    if (TEST) { if (window.ppAcademyBootGo) window.ppAcademyBootGo(); return; }
    try {
      const acc = await ask({ type: 'load_request' }, 'account_state', 5000);
      if (acc && !acc.error) {
        const la = localAt(), raw = localStorage.getItem(KEY);
        if (acc.cur && acc.cur.v === 3 && acc.at > la) { localStorage.setItem(KEY, JSON.stringify(expand(acc.cur))); localStorage.setItem(KEY_AT, String(acc.at)); }
        else if (raw) { const loc = JSON.parse(raw); if (loc && loc.v === 3 && (!acc.cur || la > acc.at)) send({ type: 'save', state: compact(loc), at: la || Date.now() }); }
        for (let n = 1; n <= 20; n++) {
          const se = (acc.slots || [])[n - 1]; let le = null;
          try { le = JSON.parse(localStorage.getItem(slotKey(n)) || 'null'); } catch (e) {}
          if (se && se.state && (!le || !(le.at >= se.at))) localStorage.setItem(slotKey(n), JSON.stringify({ at: se.at, state: expand(se.state) }));
          else if (le && le.state && (!se || le.at > se.at)) send({ type: 'slot', n, entry: { at: le.at, state: compact(le.state) } });
        }
      }
    } catch (e) { console.warn('[academy] Abgleich mit dem Account nicht möglich:', e.message); }
    if (window.ppAcademyBootGo) window.ppAcademyBootGo();
  })();

  // „Restart“: auch das laufende Spiel am Account löschen (sonst käme es beim nächsten Start zurück).
  const rb = $('bReset');
  if (rb) rb.onclick = async () => {
    if (TEST) { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_AT); } catch (e) {} location.reload(); return; }
    clearTimeout(saveT); saveT = null;
    try { await ask({ type: 'reset' }, 'reset_done', 5000); } catch (e) {}
    try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_AT); } catch (e) {}
    location.reload();
  };

  // ── Booster: Öffnung wie im Shop des Spiels (gleiche Animation, Tooltips beim Überfahren) ──
  let boosterWaiter = null;
  // packId: Pack-Typ des Spiels (cards-ui.js PACKS), damit die Öffnung genau dieses Pack zeigt.
  window.ppAcademyBooster = (pack, after, packId) => {
    try { unlockAudio(); } catch (e) {}
    const o = $('overlay'); if (o) { o.hidden = true; o.innerHTML = ''; }
    // Danach zurück ins Fenster, aus dem geöffnet wurde (Pockets); die Karten stehen schon in der Sammlung.
    boosterWaiter = () => { if (typeof after === 'function') { const ov = $('overlay'); if (ov) ov.hidden = false; after(); } };
    // Anzeigename des Packs (das Community-Set kann nach Mikotos Quest anders heißen, 71-q-mikoto-set.js); das Spiel zeigt ihn statt pack.name
    let packName = null; try { const C = window.PPCards, p = C && C.PACKS && C.PACKS.find(x => x.id === packId); if (p && C.packLabel) packName = C.packLabel(p); } catch (e) {}
    send({ type: 'booster', cards: pack, packId: packId || null, packName });
  };
  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN || !e.data || e.data.pp !== 'academy' || e.data.type !== 'booster_done') return;
    const w = boosterWaiter; boosterWaiter = null; if (w) w();
  });

  // ── Verlassen ──
  const leave = document.createElement('button');
  leave.className = 'sm'; leave.id = 'bLeave'; leave.textContent = TEST ? 'Back to editor' : 'Leave'; leave.title = TEST ? 'Test over: back to the map editor' : 'Back to the main menu of Pixel Parties';
  leave.onclick = () => { try { sfx('ui_click', .4); } catch (e) {} if (TEST) { send({ type: 'edtest_exit' }); return; } flush(); send({ type: 'exit' }); };
  const top = $('grpSys') || $('top'); if (top) top.appendChild(leave);
  send({ type: 'ready' });
})();
