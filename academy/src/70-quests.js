<script>/* 70-quests.js */
// ═══ GESCHLOSSENES MODUL: Figuren-Quests (Rahmen) ═══
// Regeln: academy/writing/QUESTS.md, Abschnitt „Rahmen (für alle gleich)“. Story-Autoren müssen diese Datei NICHT lesen; sie
// benutzen nur die Schnittstelle unten.
//
//   • Start organisch und automatisch: Hat eine Figur 50 Zuneigung (vars.aff_<id>), beginnt ihre Quest von selbst. Die Quest-Datei
//     legt dafür ein Ereignis an (STORY.world.events.push({ id, scene, at, from, to, when: (s) => STORY.quest.ready(s, "<id>") && … })),
//     die Einstiegsszene ruft als ersten Schritt QUEST.begin("<id>"). Keine Liste verfügbarer Quests; startet eine Quest nicht, sieht
//     der Spieler nichts.
//   • Nur EINE Quest zur Zeit. Warten mehrere Figuren mit 50+, kommt die zuerst dran, die die 50 zuerst erreicht hat (Reihenfolge der
//     Beobachtung, s.quest.queue), und frühestens am Tag nach dem Ende der vorigen Quest.
//   • Visitor: Ab Tag 26 beginnt keine Quest mehr, deren Figur in diesem Lauf Wirt ist oder als Opfer vorgesehen ist (VICTIMS unten,
//     aus plot.HOSTS.<wirt>.victims und _common.victims der Bibel). Kein Hinweis, keine Sperre: es passiert einfach nichts. Ein Opfer,
//     das zurückgewonnen wurde (Flag memories_back_<id>), kann danach normal beginnen. Läuft eine Quest schon, läuft sie weiter:
//     beim Wirt in der Visitor-Fassung (STORY.quest.hosted), ein Opfer fällt nicht, solange seine Quest läuft (STORY.quest.protects;
//     die Akt-2-Opferlogik muss das abfragen).
//   • Questlog: Pockets › Quests zeigt begonnene Quests mit ihren Einträgen (QUEST.log), abgeschlossene darunter.
//   • Skill: QUEST.finish("<id>") gibt am Ende den Skill der Figur (STORY.skills.grant), Rowan weiß nichts davon.
//   • Testhilfe (nur im Entwicklermodus, #app.dev: ?dev oder localStorage academy_dev=1, umschaltbar mit Strg+Alt+D): Ein Klick auf
//     eine Figur mit fertiger Quest im People-Fenster startet sie sofort (def.cheat bereitet Ort/Zeit/Flags vor), sofern keine läuft.
//
// SCHNITTSTELLE
//   STORY.quest.def(id, { title, start, cheat?, window?, stages? })   Quest anmelden (in der Quest-Datei, beim Laden).
//       title: Questname (Questlog); start: Szene des Einstiegs; cheat(s): Testhilfe vor dem Start (Uhrzeit, Tag, Flags, Zuneigung; nicht den Ort: die Einstiegsszene setzt ihren Hintergrund, danach steht Rowan wieder, wo er war);
//       window(s): Zeitfenster für den Start (z. B. (s) => s.day < 26); ohne = immer.
//   STORY.quest.ready(s, id)     darf der Einstieg JETZT kommen? (für das when des Start-Ereignisses; Ort/Uhrzeit/Wetter prüft das Ereignis selbst)
//   STORY.quest.active(s)        id der laufenden Quest oder null
//   STORY.quest.running(s, id)   läuft die Quest dieser Figur?        STORY.quest.done(s, id)   abgeschlossen?
//   STORY.quest.stage(s, id)     Fortschritt (Zahl, Start 0; QUEST.stage setzt ihn)
//   STORY.quest.hosted(s, id)    ist die Figur in diesem Lauf (ab Tag 27) der Wirt des Visitors? → Visitor-Fassung der restlichen Schritte
//   STORY.quest.protects(s, id)  darf die Figur gerade NICHT fallen? (ihre Quest läuft)
//   STORY.quest.blocked(s, id)   Visitor-Sperre ab Tag 26 (Wirt/Opfer des Laufs); nur zur Auskunft
//   STORY.quest.list()           angemeldete Quests [{ id, title, start }]
// SCHRITTE (für steps-Listen der Quest-Szenen; globales QUEST)
//   QUEST.begin(id)          Quest beginnt (Questlog, active)          QUEST.log(id, text)    Eintrag im Questlog (kurz, Rowans Blick)
//   QUEST.stage(id, n)       Fortschritt setzen                         QUEST.finish(id)       Quest abgeschlossen, Skill der Figur
//   QUEST.fail(id, text?)    Quest endet ohne Skill (nur wenn der Eintrag in QUESTS.md das vorsieht; sonst gibt es kein Scheitern)
// SPIELSTAND (nur hier geschrieben): s.quest = { active, queue: [ids], started: {id: Tag}, done: {id: Tag}, failed: {id: Tag},
//   stage: {id: n}, log: {id: [[Tag, Text], …]}, lastEnd: Tag }
(function () {
  const DEFS = {}, ORDER = [];
  const NEED = 50;
  // Opfer je Wirt (Bibel plot.HOSTS.<wirt>.victims, in eckigen Klammern genannte Figuren) und in jedem Lauf (_common.victims: Nathan).
  // Nur Classmates zählen hier (nur sie haben Quests).
  const COMMON = ['nathan'];
  const VICTIMS = { sunny: ['freddie', 'ed', 'noor', 'teobalt'], fiona: ['maisie', 'leona', 'sammy'], pippa: ['georgie', 'victoria'],
    marit: ['cas', 'eloise'], inya: ['gideon', 'rana'], freya: ['hedda', 'tobias', 'trixie'] };
  const V = (s) => s.vars || (s.vars = {});
  const F = (s) => s.flags || (s.flags = {});
  const aff = (s, id) => Number(V(s)['aff_' + id]) || 0;
  const st = (s) => { const q = s.quest || (s.quest = {}); q.queue = q.queue || []; q.started = q.started || {}; q.done = q.done || {};
    q.failed = q.failed || {}; q.stage = q.stage || {}; q.log = q.log || {}; if (q.active === undefined) q.active = null; return q; };
  const peek = (s) => s.quest || {};
  const hostOf = (s) => { const v = V(s); if (v.host) return v.host; if (s.day >= 27 && typeof STORY.visitorHost === 'function') { try { return STORY.visitorHost(s); } catch (e) {} } return null; };
  function blocked(s, id) {
    if (!s || s.day < 26 || F(s)['memories_back_' + id]) return false;
    let host = V(s).host || null;
    if (!host && typeof STORY.visitorHost === 'function') { try { host = STORY.visitorHost(s); } catch (e) {} }
    if (id === host || COMMON.indexOf(id) >= 0) return true;
    return !!(host && (VICTIMS[host] || []).indexOf(id) >= 0);
  }
  const fresh = (s, id) => { const q = peek(s); return !!DEFS[id] && !(q.started || {})[id] && !(q.done || {})[id] && !(q.failed || {})[id]; };
  const windowOk = (s, id) => { const w = DEFS[id] && DEFS[id].window; if (!w) return true; try { return !!w(s); } catch (e) { return false; } };
  const eligible = (s, id) => fresh(s, id) && aff(s, id) >= NEED && !blocked(s, id) && windowOk(s, id);
  // Wer hat die 50 erreicht? Bei jeder Abfrage nachtragen (die Ereignisse werden nach jeder Szene geprüft)
  function track(s) { const q = st(s); for (const id of ORDER) if (q.queue.indexOf(id) < 0 && aff(s, id) >= NEED && fresh(s, id)) q.queue.push(id); return q; }
  function ready(s, id) {
    if (!s || !eligible(s, id)) return false;
    const q = track(s);
    if (q.active) return false;
    if (q.lastEnd != null && s.day <= q.lastEnd) return false;
    for (const x of q.queue) { if (x === id) return true; if (eligible(s, x)) return false; }
    return false;
  }
  const def = (id, d) => { if (!id || !d || !d.start) return; if (!DEFS[id]) ORDER.push(id); DEFS[id] = Object.assign({ id, title: id }, d); };
  const addLog = (s, id, text) => { if (!text) return; const q = st(s); (q.log[id] = q.log[id] || []).push([s.day, String(text)]); };
  function begin(s, id) { const q = st(s); if (q.started[id]) return; q.started[id] = s.day; q.active = id; q.stage[id] = q.stage[id] || 0;
    const i = q.queue.indexOf(id); if (i >= 0) q.queue.splice(i, 1); }
  function end(s, id, ok) { const q = st(s); (ok ? q.done : q.failed)[id] = s.day; if (q.active === id) q.active = null; q.lastEnd = s.day;
    if (ok && STORY.skills && STORY.skills.grant) { try { STORY.skills.grant(s, id); } catch (e) {} } }

  STORY.quest = {
    def, ready, blocked,
    active: (s) => peek(s).active || null,
    running: (s, id) => peek(s).active === id,
    done: (s, id) => !!(peek(s).done || {})[id],
    started: (s, id) => !!(peek(s).started || {})[id],
    stage: (s, id) => ((peek(s).stage || {})[id]) || 0,
    hosted: (s, id) => hostOf(s) === id,
    protects: (s, id) => peek(s).active === id,
    list: () => ORDER.map(id => ({ id, title: DEFS[id].title, start: DEFS[id].start })),
    _def: (id) => DEFS[id] || null
  };
  // Schritte für Szenen
  globalThis.QUEST = {
    begin: (id) => ({ run: (s) => begin(s, id) }),
    log: (id, text) => ({ run: (s) => addLog(s, id, text) }),
    stage: (id, n) => ({ run: (s) => { st(s).stage[id] = n; } }),
    finish: (id) => ({ run: (s) => end(s, id, true) }),
    fail: (id, text) => ({ run: (s) => { if (text) addLog(s, id, text); end(s, id, false); } })
  };

  // ── Oberfläche (nur im Browser) ──
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  const nameOf = (id) => { try { return typeof callName === 'function' ? callName(id) : id; } catch (e) { return id; } };
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const html = () => {
    const q = peek(S), ids = Object.keys(q.started || {}).sort((a, b) => (q.started[b] - q.started[a]));
    const row = (id, state) => { const d = DEFS[id] || { title: id }, L = (q.log || {})[id] || [];
      return '<div class="ppc-row" style="display:block;padding:6px 8px;margin:6px 0;box-shadow:0 0 0 2px ' + (state === 'on' ? 'var(--gold)' : 'var(--edge)') + '">'
        + '<b>' + escH(d.title) + '</b> · ' + escH(nameOf(id)) + (state === 'on' ? '' : ' <span class="note">· ' + (state === 'done' ? 'done' : 'over') + '</span>')
        + (L.length ? '<br>' + L.map(e => '<span class="note">Day ' + e[0] + ':</span> ' + escH(e[1])).join('<br>') : '') + '</div>'; };
    let h = '';
    for (const id of ids) if (q.active === id) h += row(id, 'on');
    for (const id of ids) if (q.active !== id) h += row(id, (q.done || {})[id] ? 'done' : 'over');
    return h || '<div class="note">Nothing yet.</div>';
  };
  (window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: 'quests', label: 'Quests', after: 'skill',
    show: () => typeof S !== 'undefined' && !!S && Object.keys(peek(S).started || {}).length > 0, count: () => null, html, bind: () => {} });

  // Testhilfe: Klick auf eine Figur im People-Fenster (_tail.html ruft window.ppPeopleClick) startet ihre Quest
  const dev = () => { const a = document.getElementById('app'); return !!(a && a.classList.contains('dev')); };
  window.ppPeopleClick = (id) => {
    if (!dev() || !DEFS[id] || typeof S === 'undefined' || !S) return false;
    const q = peek(S), d = DEFS[id];
    if (q.active || (q.started || {})[id] || (q.done || {})[id]) {
      try { if (typeof toast === 'function') toast('quest', 'Quest cheat', q.active ? 'A quest is already running: ' + escH((DEFS[q.active] || {}).title || q.active) + '.' : 'This quest was already played.'); } catch (e) {}
      return false;
    }
    if (typeof busy !== 'undefined' && busy) return false;
    const o = document.getElementById('overlay'); if (o) { o.hidden = true; o.innerHTML = ''; }
    mutate(s => { if (aff(s, id) < NEED) V(s)['aff_' + id] = NEED; if (d.cheat) { try { d.cheat(s); } catch (e) { console.warn('quest cheat', e); } } });
    try { if (typeof toast === 'function') toast('quest', 'Quest cheat', escH(d.title) + ' starts now.'); } catch (e) {}
    (async () => { try { await conversation(async () => { await playScene(d.start); }, [], S.location, undefined, { scene: d.start, preset: [], keep: S.location }); } catch (e) { console.warn('quest cheat', e); } })();
    return true;
  };
  // Entwicklermodus umschalten: Strg+Alt+D (merkt sich localStorage academy_dev)
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey && e.altKey && (e.key === 'd' || e.key === 'D'))) return;
    const a = document.getElementById('app'); if (!a) return;
    const on = !a.classList.contains('dev'); a.classList.toggle('dev', on);
    try { localStorage.setItem('academy_dev', on ? '1' : '0'); } catch (x) {}
    try { if (typeof toast === 'function') toast('dev', 'Developer mode', on ? 'On. Click a character with a finished quest in People to start it.' : 'Off.'); } catch (x) {}
  });
  // Flags-Fenster: Quests auflisten, laufende beenden
  window.addEventListener('load', () => { try {
    const base = document.getElementById('bDebug').onclick;
    document.getElementById('bDebug').onclick = () => { base(); const p = document.getElementById('pbody'); if (!p) return; const b = document.createElement('p');
      b.innerHTML = 'Quests (' + ORDER.map(id => escH(id)).join(', ') + '): active ' + escH(STORY.quest.active(S) || '–') + ' <button id="ppqT1">Test: finish active quest</button> <button id="ppqT2">Test: reset all quests</button>'; p.append(b);
      document.getElementById('ppqT1').onclick = () => mutate(s => { const a = peek(s).active; if (a) end(s, a, true); });
      document.getElementById('ppqT2').onclick = () => mutate(s => { delete s.quest; }); };
  } catch (e) {} });
})();
</script>
