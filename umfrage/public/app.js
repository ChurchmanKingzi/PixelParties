'use strict';
/**
 * Roboter-Umfrage – Client.
 * Alles Inhaltliche (Texte, Fragen, Roboter, Tonspuren) steht in config/study.json.
 */
(() => {
  const app = document.getElementById('app');
  const SS_KEY = 'roboter-umfrage-state-v1';

  // Standalone-Fassung (eine einzige HTML-Datei, kein Server): Konfiguration und Dateien sind eingebettet
  const STANDALONE = !!(window.__PP_CONFIG__ || window.__PP_CONFIGS__);
  const asset = (p) => (window.__PP_ASSETS__ && window.__PP_ASSETS__[p]) || p;
  const RESULTS_KEY = 'roboter-umfrage-ergebnisse-v1';

  let CFG = null; // Konfiguration
  let CFGS = {}; // Konfiguration(en) nach Sprachcode, aktuell nur { de: … }
  let LANG = null;
  function setLanguage(l) {
    LANG = l;
    CFG = CFGS[l];
    document.title = CFG.title;
    const brand = document.getElementById('brand');
    if (brand) brand.textContent = CFG.title;
    document.documentElement.lang = CFG.lang || l;
    document.documentElement.dataset.theme = CFG.theme || 'kids';
    const banner = document.getElementById('banner');
    banner.textContent = T('banner');
    banner.hidden = !CFG.placeholderMode;
    updateSfxButton();
  }
  /** Oberflächentexte aus config.ui (Sprache je Konfiguration), {platzhalter} werden ersetzt. */
  const T = (key, vars) => {
    let str = (CFG && CFG.ui && CFG.ui[key]) ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.split('{' + k + '}').join(String(v));
    return str;
  };

  // ------------------------------------------------------------ Klick-Sounds
  // Synthetisch per WebAudio (keine Dateien), leise, für alle Antworten gleich (keine Wertung durch Tonhöhe).
  // Stumm, solange eine Roboterstimme läuft; per Knopf oben rechts abschaltbar (gilt für diese Browser-Sitzung).
  const SFX_KEY = 'roboter-umfrage-sfx';
  let sfxOn = true;
  try {
    sfxOn = sessionStorage.getItem(SFX_KEY) !== 'aus';
  } catch (_) {}
  let actx = null;
  let sfxErr = false; // gesetzt, wenn eine Prüfung fehlschlug (dann kein „Weiter“-Ton)
  // [Frequenz, Start (s), Dauer (s), Wellenform, Lautstärke, Ziel-Frequenz]
  const SFX = {
    pop: [[640, 0, 0.08, 'triangle', 0.13, 400]],
    tick: [[920, 0, 0.05, 'triangle', 0.1, 1100]],
    next: [[523, 0, 0.09, 'triangle', 0.13], [784, 0.08, 0.16, 'triangle', 0.13]],
    error: [[220, 0, 0.18, 'triangle', 0.15, 160]],
    happy: [[659, 0, 0.1, 'triangle', 0.14], [880, 0.09, 0.1, 'triangle', 0.14], [1175, 0.18, 0.3, 'triangle', 0.14]],
    // „enttäuschter“ Posaunen-Sound: drei absteigende, schwebende Töne
    sad: [[392, 0, 0.28, 'sawtooth', 0.08, 370], [349, 0.28, 0.28, 'sawtooth', 0.08, 330], [311, 0.56, 0.7, 'sawtooth', 0.09, 196]],
    done: [[523, 0, 0.13, 'triangle', 0.13], [659, 0.12, 0.13, 'triangle', 0.13], [784, 0.24, 0.13, 'triangle', 0.13], [1047, 0.36, 0.34, 'triangle', 0.13]],
  };
  function sfxCtx() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try {
        actx = new C();
      } catch (_) {
        return null;
      }
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  // ------------------------------------------------------------ Sprachwiedergabe (Web-Audio)
  // Stimmen und Testton laufen über Web-Audio statt <audio src="data:…">: iOS-Safari (und damit auch Chrome auf iOS)
  // spielt große eingebettete Audiodaten in Medien-Elementen oft gar nicht ab, Web-Audio dagegen zuverlässig.
  // Die Dateien werden einmal decodiert und im Speicher gehalten (clipCache).
  const clipCache = new Map(); // Pfad -> Promise<AudioBuffer>
  function assetBytes(path) {
    const src = asset(path);
    if (src.startsWith('data:')) {
      const bin = atob(src.slice(src.indexOf(',') + 1));
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return Promise.resolve(u8.buffer);
    }
    return fetch(src).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    });
  }
  function loadClip(path) {
    if (clipCache.has(path)) return clipCache.get(path);
    const prom = assetBytes(path).then(
      (bytes) =>
        new Promise((resolve, reject) => {
          const c = sfxCtx();
          if (!c) return reject(new Error('kein Web-Audio'));
          // Callback-Form: ältere Safari-Versionen kennen die Promise-Form nicht
          const r = c.decodeAudioData(bytes, resolve, reject);
          if (r && r.catch) r.catch(reject);
        })
    );
    prom.catch(() => clipCache.delete(path));
    clipCache.set(path, prom);
    return prom;
  }
  /** Lädt die Töne dieses Durchgangs schon vor, damit das Abspielen sofort startet. */
  function preloadClips() {
    const paths = [CFG.testSound].concat(S ? S.trials.map((t) => voiceById(t.voiceId).audio) : []);
    paths.reduce((chain, p) => chain.then(() => loadClip(p)).catch(() => {}), Promise.resolve());
  }
  /** Spielt einen Clip und gibt ein Steuerobjekt wie ein Audio-Element zurück ({paused, pause()}). */
  function playClip(path, h) {
    const ctrl = {
      paused: false,
      stopped: false,
      node: null,
      el: null,
      pause() {
        if (this.stopped) return;
        this.stopped = true;
        this.paused = true;
        try {
          if (this.node) this.node.stop();
          if (this.el) this.el.pause();
        } catch (_) {}
      },
    };
    const end = () => {
      if (ctrl.stopped) return;
      ctrl.stopped = true;
      ctrl.paused = true;
      h.onended && h.onended();
    };
    const fail = (e) => {
      if (ctrl.stopped) return;
      ctrl.stopped = true;
      ctrl.paused = true;
      h.onerror && h.onerror(e);
    };
    (async () => {
      try {
        const c = sfxCtx();
        if (!c) throw new Error('kein Web-Audio');
        const buf = await loadClip(path);
        if (ctrl.stopped) return;
        if (c.state !== 'running') await c.resume();
        if (ctrl.stopped) return;
        const node = c.createBufferSource();
        node.buffer = buf;
        node.connect(c.destination);
        node.onended = end;
        ctrl.node = node;
        node.start(0);
        h.onplay && h.onplay();
      } catch (e) {
        if (ctrl.stopped) return;
        // Rückfall: normales Audio-Element mit Blob-Adresse (statt data:-URL)
        try {
          const bytes = await assetBytes(path);
          const a = new Audio(URL.createObjectURL(new Blob([bytes], { type: /\.wav$/i.test(path) ? 'audio/wav' : 'audio/mpeg' })));
          ctrl.el = a;
          a.addEventListener('ended', end);
          a.addEventListener('error', () => fail(e));
          a.addEventListener('play', () => h.onplay && h.onplay());
          await a.play();
        } catch (e2) {
          fail(e2);
        }
      }
    })();
    return ctrl;
  }

  /** Handys erlauben Ton erst nach einer Berührung: beim ersten Antippen AudioContext erzeugen/fortsetzen,
   *  einen stummen Puffer abspielen (iOS) und die Audio-Sitzung auf „Wiedergabe“ stellen (iOS 16.4+: dann
   *  gilt der Lautlos-Schalter nicht mehr für Web-Audio). */
  let audioUnlocked = false;
  function unlockAudio() {
    if (audioUnlocked) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {}
    const c = sfxCtx();
    if (!c) return;
    try {
      const src = c.createBufferSource();
      src.buffer = c.createBuffer(1, 1, 22050);
      src.connect(c.destination);
      src.start(0);
    } catch (_) {}
    if (c.state === 'running') audioUnlocked = true;
  }
  ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
  function playSfx(name) {
    if (!sfxOn || !SFX[name]) return;
    if (currentAudio && !currentAudio.paused) return; // nie über die Roboterstimme legen
    const c = sfxCtx();
    if (!c) return;
    const t0 = c.currentTime;
    for (const [freq, at, dur, type, vol, to] of SFX[name]) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0 + at);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + at + dur);
      g.gain.setValueAtTime(0.0001, t0 + at);
      g.gain.linearRampToValueAtTime(vol, t0 + at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      o.connect(g).connect(c.destination);
      o.start(t0 + at);
      o.stop(t0 + at + dur + 0.02);
    }
  }
  function sfxFail() {
    sfxErr = true;
    playSfx('error');
  }
  function updateSfxButton() {
    const b = document.getElementById('sfx-toggle');
    if (!b) return;
    const on = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const off = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    b.innerHTML = sfxOn ? on : off;
    b.setAttribute('aria-pressed', String(sfxOn));
    const label = sfxOn ? T('sfxOn') : T('sfxOff');
    b.title = label;
    b.setAttribute('aria-label', label);
  }
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t && t.matches && t.matches('input[type=radio], input[type=checkbox]')) playSfx('tick');
  });
  document.addEventListener('click', (e) => {
    const tog = e.target.closest && e.target.closest('#sfx-toggle');
    if (tog) {
      sfxOn = !sfxOn;
      try {
        sessionStorage.setItem(SFX_KEY, sfxOn ? 'an' : 'aus');
      } catch (_) {}
      updateSfxButton();
      playSfx('pop'); // Bestätigung beim Einschalten (beim Ausschalten bleibt es still)
      return;
    }
    const b = e.target.closest && e.target.closest('.btn');
    if (!b || b.disabled || b.classList.contains('btn-listen')) return; // Hör-Knöpfe: die Stimme selbst ist die Rückmeldung
    const kind = b.classList.contains('btn-primary') ? 'next' : 'pop';
    // erst nach dem Knopf-Handler entscheiden: schlug die Prüfung fehl (sfxFail), gibt es nur den Fehlerton
    setTimeout(() => {
      if (sfxErr) {
        sfxErr = false;
        return;
      }
      playSfx(kind);
    }, 0);
  }, true); // Capture: Zustand des Knopfes VOR seinem eigenen Handler (z. B. „Starten“ deaktiviert sich selbst)
  let S = null; // Zustand dieses Teilnehmers (wird komplett an den Server gesendet)
  let stepIdx = 0;
  let steps = [];
  let currentAudio = null;
  let saveError = false;
  let pageEnter = 0; // Zeitpunkt des Seitenaufbaus (für Antwortzeiten)

  // ------------------------------------------------------------ Hilfsfunktionen
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v; // nur für eigene SVG-Strings
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return e;
  }

  function randInt(n) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / n) * n;
    do crypto.getRandomValues(buf);
    while (buf[0] >= limit);
    return buf[0] % n;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function uuid() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  const nowIso = () => new Date().toISOString();
  const robotById = (id) => CFG.robots.find((r) => r.id === id);
  const voiceById = (id) => CFG.voices.find((v) => v.id === id);

  function faceSvg(value) {
    const c = [-14, -7, 0, 8, 17][value - 1];
    return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="21" fill="#ffd23f" stroke="#1b2a4e" stroke-width="3"/>
      <circle cx="17" cy="19" r="2.8" fill="#1b2a4e"/><circle cx="31" cy="19" r="2.8" fill="#1b2a4e"/>
      <path d="M15 32 Q24 ${32 + c} 33 32" fill="none" stroke="#1b2a4e" stroke-width="3.2" stroke-linecap="round"/></svg>`;
  }
  const eqHtml = '<i></i><i></i><i></i><i></i>';
  function playBtn(label, cls, aria) {
    return el('button', { class: 'btn btn-listen ' + (cls || ''), type: 'button', 'aria-label': aria }, el('span', { class: 'eq', html: eqHtml, 'aria-hidden': 'true' }), el('span', { class: 'btn-label', text: label }));
  }
  const speakerSvg =
    '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

  // ------------------------------------------------------------ Speichern
  function persistLocal() {
    try {
      sessionStorage.setItem(SS_KEY, JSON.stringify({ S, stepIdx }));
    } catch (_) {}
  }
  function clearLocal() {
    try {
      sessionStorage.removeItem(SS_KEY);
    } catch (_) {}
  }

  function readResults() {
    try {
      return JSON.parse(localStorage.getItem(RESULTS_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }
  function saveStandalone(final) {
    try {
      const all = readResults();
      const i = all.findIndex((x) => x.sessionId === S.sessionId);
      const rec = { sessionId: S.sessionId, completed: !!final || (i >= 0 && all[i].completed), state: JSON.parse(JSON.stringify(S)) };
      if (i >= 0) all[i] = rec;
      else all.push(rec);
      localStorage.setItem(RESULTS_KEY, JSON.stringify(all));
      saveError = false;
      return true;
    } catch (_) {
      saveError = true; // z. B. Speicher gesperrt -> Sicherungsdatei am Ende
      return false;
    }
  }

  async function save(final) {
    if (!S) return true;
    S.updatedAt = nowIso();
    if (final) S.completedAt = S.completedAt || nowIso();
    persistLocal();
    if (STANDALONE) return saveStandalone(final);
    try {
      const r = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: S.sessionId, final: !!final, state: S }),
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      saveError = false;
      return true;
    } catch (e) {
      saveError = true;
      return false;
    }
  }

  // ------------------------------------------------------------ Start
  async function init() {
    let loaded;
    try {
      loaded = STANDALONE ? window.__PP_CONFIGS__ || window.__PP_CONFIG__ : await (await fetch('/study.json', { cache: 'no-store' })).json();
      CFGS = loaded.robots ? { [loaded.lang || 'de']: loaded } : loaded; // einzelne Konfiguration oder Master
    } catch (e) {
      app.replaceChildren(el('p', { class: 'fatal', text: 'The survey could not be loaded. / Die Umfrage konnte nicht geladen werden.' }));
      return;
    }
    const langs = Object.keys(CFGS);
    const firstLang = CFGS.de ? 'de' : langs[0];
    if (STANDALONE && location.hash === '#daten') {
      setLanguage(firstLang);
      return renderDataPage();
    }

    // Wiederaufnahme nach versehentlichem Neuladen (in der gewählten Sprache)
    try {
      const raw = sessionStorage.getItem(SS_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const sl = saved && saved.S && (saved.S.language || firstLang);
        if (sl && CFGS[sl] && !saved.S.completedAt && saved.S.configVersion === CFGS[sl].configVersion) {
          setLanguage(sl);
          S = saved.S;
          steps = buildSteps();
          stepIdx = Math.min(saved.stepIdx, steps.length - 1);
          preloadClips();
          return render();
        }
      }
    } catch (_) {}
    S = null;
    setLanguage(firstLang);
    steps = [{ id: 'welcome' }];
    stepIdx = 0;
    render();
  }

  // Standalone: gleiche Block-Randomisierung wie der Server, Zähler = bisher gespeicherte Durchgänge in diesem Browser
  function permutations(arr) {
    if (arr.length <= 1) return [arr.slice()];
    return arr.flatMap((x, i) => permutations(arr.slice(0, i).concat(arr.slice(i + 1))).map((p) => [x].concat(p)));
  }
  function balancedLocalAssignment() {
    const rids = CFG.robots.map((r) => r.id);
    const vids = CFG.voices.map((v) => v.id);
    const cells = [];
    permutations(rids).forEach((order) =>
      permutations(vids).forEach((vp) => {
        const voiceByRobot = {};
        rids.forEach((r, i) => (voiceByRobot[r] = vp[i]));
        cells.push({ order, voiceByRobot, key: order.join('>') + '|' + rids.map((r) => r + '=' + voiceByRobot[r]).join(',') });
      })
    );
    const counts = {};
    readResults().forEach((x) => x.state && x.state.assignment && (counts[x.state.assignment.cell] = (counts[x.state.assignment.cell] || 0) + 1));
    const min = Math.min(...cells.map((c) => counts[c.key] || 0));
    const pool = cells.filter((c) => (counts[c.key] || 0) === min);
    const c = pool[randInt(pool.length)];
    return { robotOrder: c.order, voiceByRobot: c.voiceByRobot, cell: c.key, offline: true };
  }

  // ---- Standalone: Ergebnisse ansehen/herunterladen (index.html#daten)
  function csvEsc(v, sep) {
    if (v === null || v === undefined) return '';
    const t = String(v);
    return t.includes(sep) || /["\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function trialsCsv(all, sep) {
    const constructs = [...new Set(CFG.robotItems.map((i) => i.construct))];
    const mean = (a) => {
      const v = a.filter((n) => typeof n === 'number');
      return v.length ? Math.round((v.reduce((x, y) => x + y, 0) / v.length) * 1000) / 1000 : '';
    };
    const rows = [];
    all.forEach(({ sessionId, completed, state: st }) => {
      const C = CFGS[st.language] || CFG;
      const lab = (kind, id) => ((C[kind] || []).find((x) => x.id === id) || {}).label || '';
      (st.trials || []).forEach((t) => {
        const row = {
          session_id: sessionId, study_id: st.studyId, language: st.language || '', config_version: st.configVersion, placeholder_mode: st.placeholderMode ? 1 : 0,
          class_code: st.code || '', completed: completed ? 1 : 0, started_at: st.startedAt, completed_at: st.completedAt || '',
          cell: st.assignment.cell || '', robot_order: st.assignment.robotOrder.join('>'),
          audiocheck_heard: (st.audioCheck && st.audioCheck.heard) || '', audiocheck_attempts: (st.audioCheck && st.audioCheck.attempts) ?? '', audiocheck_error: st.audioCheck && st.audioCheck.playError ? 1 : 0,
          quiz_answer: st.quiz ? st.quiz.answer ?? '' : '', quiz_correct: st.quiz && st.quiz.correct !== null ? (st.quiz.correct ? 1 : 0) : '', quiz_options_order: st.quiz ? st.quiz.order.join('>') : '', quiz_rt_ms: st.quiz ? st.quiz.rtMs ?? '' : '',
          voice_order: st.assignment.robotOrder.map((r) => st.assignment.voiceByRobot[r]).join('>'),
          sequence: st.assignment.robotOrder.map((r) => r + '+' + st.assignment.voiceByRobot[r]).join('>'),
        };
        Object.entries(st.background || {}).forEach(([k, v]) => (row['bg_' + k] = v));
        Object.entries(st.pre || {}).forEach(([k, v]) => (row['pre_' + k] = v));
        Object.entries(st.post || {}).forEach(([k, v]) => (row['post_' + k] = v));
        Object.assign(row, {
          trial_position: t.position, robot_id: t.robotId, robot_label: lab('robots', t.robotId), voice_id: t.voiceId,
          voice_label: lab('voices', t.voiceId), pairing: t.robotId + '+' + t.voiceId, audio_plays: t.audioPlays,
          listened_fully: t.audioCompleted ? 1 : 0, audio_error: t.audioError ? 1 : 0,
          rating_time_s: t.ratingMs != null ? Math.round(t.ratingMs / 100) / 10 : '',
        });
        CFG.robotItems.forEach((i) => (row['item_' + i.id] = t.ratings[i.id] ?? ''));
        constructs.forEach((c) => (row['score_' + c] = mean(CFG.robotItems.filter((i) => i.construct === c).map((i) => t.ratings[i.id]))));
        const ac = CFG.attentionCheck;
        row.attention_passed = ac && ac.enabled && t.position === ac.onTrial ? (t.ratings[ac.id] === ac.correctValue ? 1 : 0) : '';
        (CFG.comparison || []).forEach((c) => {
          const ch = (st.comparison || {})[c.id];
          row['chosen_' + c.id] = ch === undefined ? '' : ch === t.robotId ? 1 : 0;
        });
        row.open_text = st.openText || '';
        rows.push(row);
      });
    });
    const cols = [];
    rows.forEach((r) => Object.keys(r).forEach((k) => cols.includes(k) || cols.push(k)));
    return '\uFEFF' + [cols.join(sep)].concat(rows.map((r) => cols.map((c) => csvEsc(r[c], sep)).join(sep))).join('\r\n') + '\r\n';
  }
  /** Hauptformat (wie Server): eine Zeile je Person, nur abgeschlossene Teilnehmer. */
  function personsCsv(all, sep) {
    const optLabel = (qid, v) => {
      const q = (CFG.background || []).find((x) => x.id === qid);
      const o = q && q.options && q.options.find((o) => o.value === v);
      return o ? o.label : v ?? '';
    };
    const cols = ['ID', 'Klassenstufe', 'Alter', 'Geschlecht'];
    for (let p = 1; p <= CFG.robots.length; p++) {
      cols.push(`Durchgang ${p} – Kombination (Roboter + Stimme)`);
      CFG.robotItems.forEach((i) => cols.push(`Durchgang ${p} – ${i.text}`));
    }
    const quizQ = CFG.attentionQuiz && CFG.attentionQuiz.text;
    if (quizQ) cols.push(quizQ);
    // Am Ende je Kombination Roboter + Stimme eine Spalte pro Frage (nur bei Personen gefüllt, die sie erlebt haben)
    const comboCol = (r, v, i) => `${r.label} + ${v.label} – ${i.text}`;
    CFG.robots.forEach((r) => CFG.voices.forEach((v) => CFG.robotItems.forEach((i) => cols.push(comboCol(r, v, i)))));
    const rows = all.filter((x) => x.completed && x.state && x.state.trials).map(({ sessionId, state: st }) => {
      const bg = st.background || {};
      const row = { ID: sessionId, Klassenstufe: optLabel('grade', bg.grade), Alter: bg.age ?? '', Geschlecht: optLabel('gender', bg.gender) };
      st.trials.forEach((t) => {
        const lab = (kind, id) => ((CFG[kind] || []).find((x) => x.id === id) || {}).label || '';
        row[`Durchgang ${t.position} – Kombination (Roboter + Stimme)`] = `${lab('robots', t.robotId)} + ${lab('voices', t.voiceId)}`;
        CFG.robotItems.forEach((i) => (row[`Durchgang ${t.position} – ${i.text}`] = (t.ratings || {})[i.id] ?? ''));
      });
      if (quizQ) row[quizQ] = st.quiz && st.quiz.answer !== null && st.quiz.answer !== undefined ? st.quiz.answer : '';
      st.trials.forEach((t) => {
        const r = CFG.robots.find((x) => x.id === t.robotId);
        const v = CFG.voices.find((x) => x.id === t.voiceId);
        if (r && v) CFG.robotItems.forEach((i) => (row[comboCol(r, v, i)] = (t.ratings || {})[i.id] ?? ''));
      });
      return row;
    });
    return '\uFEFF' + [cols.map((c) => csvEsc(c, sep)).join(sep)].concat(rows.map((r) => cols.map((c) => csvEsc(r[c], sep)).join(sep))).join('\r\n') + '\r\n';
  }
  function download(name, text, type) {
    const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a);
    a.click();
    a.remove();
  }
  function renderDataPage() {
    const all = readResults();
    const done = all.filter((x) => x.completed).length;
    const stamp = new Date().toISOString().slice(0, 10);
    const semi = el('input', { type: 'checkbox', id: 'semi' });
    const btn = (label, fn, disabled) => el('button', { class: 'btn', type: 'button', onclick: fn, disabled }, label);
    app.replaceChildren(
      el('main', { class: 'card' },
        el('h1', { text: T('dataTitle') }),
        el('p', { text: T('dataStats', { n: all.length, done }) }),
        el('label', {}, semi, T('dataSemicolon')),
        el('div', { class: 'actions', style: 'justify-content:flex-start' },
          btn(T('dataCsv'), () => download(`roboter-personen-${stamp}.csv`, personsCsv(all, semi.checked ? ';' : ','), 'text/csv;charset=utf-8'), !all.length),
          btn(T('dataDetail'), () => download(`roboter-detail-${stamp}.csv`, trialsCsv(all, semi.checked ? ';' : ','), 'text/csv;charset=utf-8'), !all.length),
          btn(T('dataJson'), () => download(`roboter-roh-${stamp}.json`, JSON.stringify(all, null, 2), 'application/json'), !all.length),
          btn(T('dataDelete'), () => { if (confirm(T('dataConfirm'))) { localStorage.removeItem(RESULTS_KEY); renderDataPage(); } }, !all.length)),
        el('p', { class: 'status' }, el('a', { href: location.pathname, text: T('dataBack') }))));
  }

  function buildSteps() {
    const list = [{ id: 'welcome' }, { id: 'background' }, { id: 'audiocheck' }];
    if (CFG.preEnabled !== false) list.push({ id: 'pre' }); // Vorab-Frage (optional, config.preEnabled)
    const qz = CFG.attentionQuiz;
    S.trials.forEach((_, i) => {
      // Aufmerksamkeitsfrage direkt vor dem Roboter Nr. qz.beforeTrial (Standard: vor dem letzten)
      if (qz && qz.enabled !== false && (qz.beforeTrial || S.trials.length) === i + 1) list.push({ id: 'quiz' });
      list.push({ id: 'listen', trial: i });
      list.push({ id: 'rate', trial: i });
    });
    list.push({ id: 'comparison' });
    if (CFG.postEnabled !== false) list.push({ id: 'post' }); // Nachher-Frage (optional, config.postEnabled)
    list.push({ id: 'open' }, { id: 'thanks' });
    return list;
  }

  async function startSession(code) {
    let sessionId, assignment;
    try {
      if (STANDALONE) throw new Error('standalone');
      const r = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      ({ sessionId, assignment } = await r.json());
    } catch (e) {
      // Notfall: lokal zufällig zuordnen (wird als offline_assignment markiert)
      const robotOrder = shuffle(CFG.robots.map((r) => r.id));
      const voices = shuffle(CFG.voices.map((v) => v.id));
      const voiceByRobot = {};
      CFG.robots.forEach((r, i) => (voiceByRobot[r.id] = voices[i]));
      sessionId = uuid();
      assignment = { robotOrder, voiceByRobot, offline: true };
      if (STANDALONE) assignment = balancedLocalAssignment();
    }
    S = {
      sessionId,
      studyId: CFG.studyId,
      configVersion: CFG.configVersion,
      language: LANG,
      placeholderMode: !!CFG.placeholderMode,
      startedAt: nowIso(),
      code: code || '',
      assignment,
      consent: { given: true, at: nowIso() },
      device: {
        userAgent: navigator.userAgent,
        viewport: `${innerWidth}x${innerHeight}`,
        screen: `${screen.width}x${screen.height}`,
        language: navigator.language,
        timezone: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '',
        touch: 'ontouchstart' in window,
      },
      background: {},
      backgroundRt: {},
      audioCheck: { attempts: 0, heard: null },
      pre: {},
      post: {},
      comparison: {},
      comparisonOrder: {},
      comparisonReplays: 0,
      openText: '',
      trials: assignment.robotOrder.map((rid, i) => ({
        position: i + 1,
        robotId: rid,
        voiceId: assignment.voiceByRobot[rid],
        audioPlays: 0,
        audioCompleted: false,
        audioError: false,
        firstPlayAt: null,
        itemOrder: null,
        ratings: {},
        rtMs: {},
        ratingMs: null,
      })),
    };
    steps = buildSteps();
    stepIdx = 0;
    preloadClips();
  }

  function goNext() {
    stopAudio();
    stepIdx = Math.min(stepIdx + 1, steps.length - 1);
    persistLocal();
    render();
  }

  // ------------------------------------------------------------ Rahmen / Rendering
  function render() {
    stopAudio();
    const step = steps[stepIdx];
    pageEnter = performance.now();
    const view = VIEWS[step.id](step);
    const total = steps.length - 1;
    const showProgress = S && step.id !== 'welcome' && step.id !== 'thanks';
    const progress = showProgress
      ? el(
          'div',
          { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(stepIdx), 'aria-label': T('progress') },
          el('div', { class: 'progress-bar', style: `width:${Math.round((stepIdx / total) * 100)}%` })
        )
      : null;
    app.replaceChildren(...[progress, view].filter(Boolean));
    const h1 = app.querySelector('h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
    app.dataset.step = step.id;
  }

  function nextButton(label, onClick, opts) {
    const b = el('button', { class: 'btn btn-primary', type: 'button', onclick: onClick, disabled: opts && opts.disabled }, label);
    return b;
  }

  // ------------------------------------------------------------ Fragen-Bausteine
  /** Likert-Zeile 1–5 mit verbaler Verankerung. */
  function likertItem(item, store, rtStore, onChange) {
    const name = 'q_' + item.id;
    const fs = el('fieldset', { class: 'item', 'data-id': item.id }, el('legend', { text: item.text }));
    const row = el('div', { class: 'scale', role: 'radiogroup', 'aria-label': item.text });
    const last = CFG.scale.labels.length - 1;
    CFG.scale.labels.forEach((label, i) => {
      const v = i + 1;
      const input = el('input', {
        type: 'radio',
        name,
        value: String(v),
        checked: store[item.id] === v,
        onchange: () => {
          store[item.id] = v;
          if (rtStore) rtStore[item.id] = Math.round(performance.now() - pageEnter);
          fs.classList.remove('missing');
          onChange && onChange(item, v, fs);
          persistLocal();
        },
      });
      row.append(
        el('label', { class: 'pt' + (i === 0 || i === last ? ' pt-end' : ''), title: label }, input, CFG.scaleStyle === 'faces' ? el('span', { class: 'pt-num pt-face', html: faceSvg(v) }) : el('span', { class: 'pt-num', text: String(v) }), el('span', { class: 'pt-label', text: label }))
      );
    });
    fs.append(row);
    return fs;
  }

  function choiceItem(q, store) {
    const fs = el('fieldset', { class: 'item', 'data-id': q.id }, el('legend', { text: q.text }));
    const row = el('div', { class: 'choices', role: 'radiogroup', 'aria-label': q.text });
    q.options.forEach((o) => {
      row.append(
        el(
          'label',
          { class: 'choice' },
          el('input', {
            type: 'radio',
            name: 'q_' + q.id,
            value: o.value,
            checked: store[q.id] === o.value,
            onchange: () => {
              store[q.id] = o.value;
              fs.classList.remove('missing');
              persistLocal();
            },
          }),
          el('span', { text: o.label })
        )
      );
    });
    fs.append(row);
    return fs;
  }

  function numberItem(q, store) {
    const fs = el('fieldset', { class: 'item', 'data-id': q.id }, el('legend', { text: q.text }));
    const input = el('input', {
      class: 'number-input',
      type: 'number',
      inputmode: 'numeric',
      min: q.min,
      max: q.max,
      value: store[q.id] ?? '',
      'aria-label': q.text,
      oninput: () => {
        const n = Number(input.value);
        if (input.value !== '' && Number.isFinite(n) && n >= q.min && n <= q.max) {
          store[q.id] = n;
          fs.classList.remove('missing');
        } else delete store[q.id];
        persistLocal();
      },
    });
    fs.append(input);
    return fs;
  }

  function questionBlock(q, store, rtStore) {
    if (q.type === 'choice') return choiceItem(q, store);
    if (q.type === 'number') return numberItem(q, store);
    return likertItem(q, store, rtStore); // 'scale'
  }

  /** Prüft Pflichtfelder, markiert fehlende, springt zum ersten. true = vollständig. */
  function validate(container, questions, store) {
    let first = null;
    questions.forEach((q) => {
      if (q.required === false) return;
      const ok = store[q.id] !== undefined && store[q.id] !== null && store[q.id] !== '';
      const node = container.querySelector(`[data-id="${q.id}"]`);
      if (!ok && node) {
        node.classList.add('missing');
        first = first || node;
      }
    });
    if (first) {
      first.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      const msg = container.querySelector('.hint-missing');
      if (msg) msg.hidden = false;
      sfxFail();
      return false;
    }
    return true;
  }

  // ------------------------------------------------------------ Audio
  function stopAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
  }

  /** Bindet einen Button an den Ton eines Durchgangs. Zählt Wiedergaben und vollständiges Anhören. */
  function bindTrialPlayer(btn, trialIdx, texts, onUpdate, counter) {
    const t = S.trials[trialIdx];
    const voice = voiceById(t.voiceId);
    const label = btn.querySelector('.btn-label');
    const setLabel = (txt) => (label.textContent = txt);
    btn.addEventListener('click', () => {
      stopAudio();
      btn.disabled = true;
      btn.classList.add('is-playing');
      setLabel(texts.playing);
      const finish = () => {
        btn.classList.remove('is-playing');
        btn.disabled = false;
        setLabel(texts.again);
        onUpdate && onUpdate();
        persistLocal();
      };
      currentAudio = playClip(voice.audio, {
        onplay: () => {
          if (counter) counter();
          else {
            t.audioPlays += 1;
            t.firstPlayAt = t.firstPlayAt || nowIso();
          }
        },
        onended: () => {
          if (!counter) t.audioCompleted = true;
          finish();
        },
        onerror: () => {
          t.audioError = true;
          finish();
        },
      });
    });
  }

  // ------------------------------------------------------------ Ansichten
  const VIEWS = {
    quiz() {
      const q = CFG.attentionQuiz;
      if (!S.quiz) S.quiz = { id: q.id, order: shuffle(q.options.map((o) => o.value)), answer: null, correct: null, rtMs: null };
      const Q = S.quiz;
      const feedback = el('p', { class: 'quiz-feedback', role: 'status', 'aria-live': 'assertive' });
      const next = nextButton(T('next'), async () => {
        await save(false);
        goNext();
      }, { disabled: Q.answer === null });
      const optsEl = el('div', { class: 'quiz-opts', role: 'group', 'aria-label': q.text });
      const show = (silent) => {
        optsEl.querySelectorAll('.quiz-opt').forEach((b) => {
          b.disabled = true;
          b.classList.toggle('is-chosen', b.dataset.value === Q.answer);
          if (b.dataset.value === Q.answer) b.classList.add(Q.correct ? 'is-correct' : 'is-wrong');
        });
        feedback.textContent = Q.correct ? q.correctText : q.wrongText;
        feedback.className = 'quiz-feedback ' + (Q.correct ? 'good' : 'bad');
        next.disabled = false;
        if (!silent) playSfx(Q.correct ? 'happy' : 'sad');
      };
      Q.order.forEach((v) => {
        const o = q.options.find((x) => x.value === v);
        optsEl.append(el('button', {
          class: 'quiz-opt', type: 'button', 'data-value': v, text: o.label,
          onclick: () => {
            if (Q.answer !== null) return; // nur ein Versuch
            Q.answer = v;
            Q.correct = v === q.correctValue;
            Q.rtMs = Math.round(performance.now() - pageEnter);
            persistLocal();
            show(false);
          },
        }));
      });
      if (Q.answer !== null) show(true); // nach Neuladen: Ergebnis wieder anzeigen (ohne Ton)
      return el('main', { class: 'card' },
        el('p', { class: 'kicker', text: q.kicker || '' }),
        el('h1', { text: q.text }),
        optsEl, feedback,
        el('div', { class: 'actions' }, next));
    },

    welcome() {
      const w = CFG.welcome;
      let assented = false;
      const code = el('input', { class: 'text-input', type: 'text', id: 'code', maxlength: '40', autocomplete: 'off', value: (S && S.code) || '' });
      const hint = el('p', { class: 'hint-missing', hidden: true, text: T('hintAssent') });
      const btn = el('button', {
        class: 'btn btn-primary',
        type: 'button',
        onclick: async () => {
          if (!assented) return sfxFail(), (hint.hidden = false);
          if (w.codeRequired && !code.value.trim()) {
            code.focus();
            sfxFail();
            return (hint.textContent = T('hintCode')), (hint.hidden = false);
          }
          btn.disabled = true;
          await startSession(code.value.trim());
          await save(false);
          goNext();
        },
      }, T('start'));
      return el(
        'main',
        { class: 'card' },
        el('p', { class: 'kicker', text: T('kicker') }),
        el('h1', { class: 'hero', text: w.heading }),
        w.chips ? el('div', { class: 'chips' }, w.chips.map((c) => el('span', { class: 'chip', text: c }))) : null,
        w.paragraphs.map((p) => el('p', { text: p })),
        el('label', { class: 'assent' }, el('input', { type: 'checkbox', onchange: (e) => ((assented = e.target.checked), e.target.checked && (hint.hidden = true)) }), el('span', { text: w.assentText })),
        el('label', { class: 'code-label', for: 'code', text: w.codeLabel }),
        code,
        hint,
        el('div', { class: 'actions' }, btn)
      );
    },

    background() {
      const box = el('main', { class: 'card' }, el('h1', { text: T('bgTitle') }));
      CFG.background.forEach((q) => box.append(questionBlock(q, S.background, S.backgroundRt)));
      box.append(
        el('p', { class: 'hint-missing', hidden: true, text: T('hintMissingMany') }),
        el('div', { class: 'actions' }, nextButton(T('next'), async () => {
          if (!validate(box, CFG.background, S.background)) return;
          await save(false);
          goNext();
        }))
      );
      return box;
    },

    audiocheck() {
      const st = S.audioCheck;
      const status = el('p', { class: 'status', 'aria-live': 'polite' });
      const next = nextButton(T('next'), async () => {
        await save(false);
        goNext();
      }, { disabled: st.heard !== 'yes' });
      const play = playBtn(T('playTest'));
      play.addEventListener('click', () => {
        stopAudio();
        st.attempts += 1;
        play.disabled = true;
        play.classList.add('is-playing');
        const done = () => {
          play.classList.remove('is-playing');
          play.disabled = false;
          currentAudio = null;
        };
        currentAudio = playClip(CFG.testSound, {
          onended: done,
          onerror: () => {
            st.playError = true;
            status.textContent = T('audioFail');
            done();
          },
        });
      });
      const choice = (value, label) =>
        el('label', { class: 'choice' }, el('input', {
          type: 'radio', name: 'heard', value, checked: st.heard === value,
          onchange: () => {
            st.heard = value;
            next.disabled = value !== 'yes';
            status.textContent = value === 'yes' ? '' : T('heardNoHelp');
            persistLocal();
          },
        }), el('span', { text: label }));
      return el(
        'main',
        { class: 'card' },
        el('h1', { text: T('audioTitle') }),
        el('p', { class: 'lead', text: T('audioLead') }),
        el('div', { class: 'actions center' }, play),
        el('fieldset', { class: 'item' }, el('legend', { text: T('heardQ') }), el('div', { class: 'choices' }, choice('yes', T('yes')), choice('no', T('no')))),
        status,
        el('div', { class: 'actions' }, next)
      );
    },

    pre() {
      const box = el('main', { class: 'card' }, el('h1', { text: T('preTitle') }));
      CFG.prePost.forEach((q) => box.append(likertItem(q, S.pre, null)));
      box.append(
        el('p', { class: 'hint-missing', hidden: true, text: T('hintMissingOne') }),
        el('div', { class: 'actions' }, nextButton(T('next'), async () => {
          if (!validate(box, CFG.prePost, S.pre)) return;
          await save(false);
          goNext();
        }))
      );
      return box;
    },

    listen(step) {
      const t = S.trials[step.trial];
      const robot = robotById(t.robotId);
      const n = S.trials.length;
      const status = el('p', { class: 'status', 'aria-live': 'polite' });
      const next = nextButton(T('toQuestions'), async () => {
        await save(false);
        goNext();
      }, { disabled: true });
      const update = () => {
        const canGo = CFG.requireFullListen ? t.audioCompleted : t.audioPlays > 0;
        next.disabled = !(canGo || t.audioError);
        status.textContent = t.audioError
          ? T('audioFail')
          : canGo ? '' : T('listenWait');
      };
      const play = playBtn(t.audioPlays ? T('listenAgain') : T('listenRobot'));
      bindTrialPlayer(play, step.trial, { playing: T('speaking'), again: T('listenAgain') }, update);
      update();
      return el(
        'main',
        { class: 'card' },
        el('p', { class: 'kicker', text: T('kickerTrial', { n: t.position, m: n }) }),
        el('h1', { text: T('robotN', { n: t.position }) }),
        el('img', { class: 'robot-img', src: asset(robot.image), alt: robot.alt || '' }),
        el('div', { class: 'actions center' }, play),
        CFG.showTranscript ? el('blockquote', { class: 'transcript', text: CFG.speechText }) : null,
        status,
        el('div', { class: 'actions' }, next)
      );
    },

    rate(step) {
      const t = S.trials[step.trial];
      const robot = robotById(t.robotId);
      const ac = CFG.attentionCheck;
      const withAttn = ac && ac.enabled && ac.onTrial === t.position;
      const base = CFG.robotItems.map((i) => ({ id: i.id, text: i.text }));
      let items = base.slice();
      if (withAttn) items.push({ id: ac.id, text: CFG.scaleStyle === 'faces' && ac.textFaces ? ac.textFaces : ac.text });
      if (!t.itemOrder) {
        if (CFG.randomizeItemOrder === false) {
          // feste Reihenfolge wie in der Konfiguration; die Aufmerksamkeitsfrage kommt nach Item Nr. ac.afterItem
          const ids = base.map((i) => i.id);
          if (withAttn) ids.splice(Math.min(ac.afterItem ?? ids.length, ids.length), 0, ac.id);
          t.itemOrder = ids;
        } else {
          t.itemOrder = shuffle(items.map((i) => i.id)); // Zufallsreihenfolge pro Kind und Roboter
        }
        persistLocal(); // die tatsächlich gezeigte Reihenfolge wird mitgespeichert
      }
      items = t.itemOrder.map((id) => items.find((i) => i.id === id)).filter(Boolean);

      const box = el('main', { class: 'card' });
      const replay = playBtn(T('listenAgain'), 'btn-small');
      bindTrialPlayer(replay, step.trial, { playing: T('speaking'), again: T('listenAgain') }, null, () => {
        t.audioPlays += 1;
      });
      box.append(
        el('p', { class: 'kicker', text: T('kickerTrial', { n: t.position, m: S.trials.length }) }),
        el('div', { class: 'rate-head' }, el('img', { class: 'robot-img small', src: asset(robot.image), alt: robot.alt || '' }), el('div', {}, el('h1', { text: T('rateTitle', { n: t.position }) }), replay))
      );
      items.forEach((i) => {
        box.append(
          likertItem(i, t.ratings, t.rtMs, (item, v, fs) => {
            // zum nächsten unbeantworteten Item scrollen
            const nextEl = [...box.querySelectorAll('.item')].find((n) => !n.classList.contains('answered') && n !== fs && !t.ratings[n.dataset.id]);
            fs.classList.add('answered');
            if (nextEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) nextEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          })
        );
      });
      items.forEach((i) => t.ratings[i.id] && box.querySelector(`[data-id="${i.id}"]`).classList.add('answered'));
      box.append(
        el('p', { class: 'hint-missing', hidden: true, text: T('hintMissingMany') }),
        el('div', { class: 'actions' }, nextButton(step.trial === S.trials.length - 1 ? T('next') : T('nextRobot'), async () => {
          if (!validate(box, items, t.ratings)) return;
          t.ratingMs = Math.round(performance.now() - pageEnter);
          await save(false);
          goNext();
        }))
      );
      return box;
    },

    comparison() {
      const box = el('main', { class: 'card wide' }, el('h1', { text: T('cmpTitle') }), el('p', { class: 'lead', text: T('cmpLead') }));
      CFG.comparison.forEach((q) => {
        if (!S.comparisonOrder[q.id]) {
          // Standard: Reihenfolge wie im Durchgang (S.trials ist nach Darbietung sortiert); optional gemischt
          const order = S.trials.map((t) => t.robotId);
          S.comparisonOrder[q.id] = CFG.shuffleComparisonOrder ? shuffle(order) : order;
        }
        const fs = el('fieldset', { class: 'item', 'data-id': q.id }, el('legend', { text: q.text }));
        const grid = el('div', { class: 'cmp-grid', role: 'radiogroup', 'aria-label': q.text });
        S.comparisonOrder[q.id].forEach((rid) => {
          const idx = S.trials.findIndex((t) => t.robotId === rid);
          const robot = robotById(rid);
          const listen = playBtn(T('listen'), 'btn-small', T('listenAria', { n: S.trials[idx].position }));
          bindTrialPlayer(listen, idx, { playing: T('speaking'), again: T('listen') }, null, () => {
            S.comparisonReplays += 1;
          });
          grid.append(
            el(
              'div',
              { class: 'cmp-card' },
              el('label', {}, el('input', {
                type: 'radio', name: 'cmp_' + q.id, value: rid, checked: S.comparison[q.id] === rid,
                onchange: () => { S.comparison[q.id] = rid; fs.classList.remove('missing'); persistLocal(); },
              }), el('span', { class: 'cmp-pick' }, el('img', { src: asset(robot.image), alt: robot.alt || '' }), el('span', { text: T('robotN', { n: S.trials[idx].position }) }))),
              listen
            )
          );
        });
        fs.append(grid);
        box.append(fs);
      });
      box.append(
        el('p', { class: 'hint-missing', hidden: true, text: T('hintMissingMany') }),
        el('div', { class: 'actions' }, nextButton(T('next'), async () => {
          if (!validate(box, CFG.comparison, S.comparison)) return;
          await save(false);
          goNext();
        }))
      );
      return box;
    },

    post() {
      const box = el('main', { class: 'card' }, el('h1', { text: T('postTitle') }));
      CFG.prePost.forEach((q) => box.append(likertItem(q, S.post, null)));
      box.append(
        el('p', { class: 'hint-missing', hidden: true, text: T('hintMissingOne') }),
        el('div', { class: 'actions' }, nextButton(T('next'), async () => {
          if (!validate(box, CFG.prePost, S.post)) return;
          await save(false);
          goNext();
        }))
      );
      return box;
    },

    open() {
      const ta = el('textarea', {
        class: 'textarea', rows: '6', maxlength: String(CFG.openText.maxLength), id: 'open-text', 'aria-labelledby': 'open-label',
        oninput: () => { S.openText = ta.value; counter.textContent = `${ta.value.length} / ${CFG.openText.maxLength}`; persistLocal(); },
      });
      ta.value = S.openText || '';
      const counter = el('span', { class: 'counter', text: `${ta.value.length} / ${CFG.openText.maxLength}` });
      const btn = nextButton(T('submit'), async () => {
        btn.disabled = true;
        S.openText = ta.value;
        await save(true);
        clearLocal();
        goNext();
      });
      return el(
        'main',
        { class: 'card' },
        el('h1', { text: T('openTitle') }),
        el('p', { id: 'open-label', text: CFG.openText.text }),
        ta,
        counter,
        el('div', { class: 'actions' }, btn)
      );
    },

    thanks() {
      clearLocal();
      setTimeout(() => playSfx('done'), 200);
      const COL = ['#ff7a1a', '#2f80ff', '#2fbf71', '#ff5fa2', '#ffd23f'];
      const confetti = el('div', { class: 'celebrate', 'aria-hidden': 'true' },
        Array.from({ length: 30 }, (_, i) => el('i', { style: `left:${(i * 37 + 11) % 100}%;--d:${(i % 8) * 0.3}s;--c:${COL[i % 5]};--r:${(i * 53) % 360}deg` })));
      const star = el('div', { class: 'big-star', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" fill="#ffd23f" stroke="#1b2a4e" stroke-width="1.2" stroke-linejoin="round"/></svg>' });
      const box = el('main', { class: 'card thanks' }, confetti, star, el('h1', { text: CFG.thanks.heading }), el('p', { text: CFG.thanks.paragraph }));
      if (saveError) {
        const blob = () => URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
        box.append(
          el('div', { class: 'teacher-note', role: 'alert' },
            el('strong', { text: T('teacherLabel') }),
            T('teacherText'),
            el('div', { class: 'actions' }, el('a', { class: 'btn', href: blob(), download: `roboter-${S.sessionId}.json`, text: T('downloadBackup') })),
            el('button', { class: 'btn', type: 'button', text: T('resend'), onclick: async (e) => { if (await save(true)) { e.target.closest('.teacher-note').remove(); } } })
          )
        );
      }
      box.append(el('div', { class: 'actions' },
        STANDALONE ? el('a', { class: 'btn btn-quiet', href: '#daten', onclick: () => setTimeout(() => location.reload(), 0), text: T('viewResults') }) : null,
        el('button', { class: 'btn btn-quiet', type: 'button', onclick: () => { clearLocal(); location.hash = ''; location.reload(); }, text: T('restart') })));
      return box;
    },
  };

  init();
})();
