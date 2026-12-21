// ═══ GESCHLOSSENES MODUL: Mondkalender ═══
// Spielgestalter 10.12.2026: Der Mond läuft vom Spielbeginn an im Hintergrund mit, eine Phase je Tag (wie das Wetter). Er wird NICHT
// in der Oberfläche angezeigt (das Mond-Symbol der Kopfleiste bei klarer Nacht bleibt ein reines Wettersymbol); Figuren können
// ihn nennen (Dmitri, Trixie, Selene „always knows what the real moon is doing“), Quests fragen ihn ab (Dmitris Neumond-/Vollmond-
// Duelle, Trixies erste passende Nacht: Mond und klarer Himmel, zusammen mit STORY.weather).
// Anker: Vollmond an Tag 62 (Bibel: Harvest Moon Night Market), Umlauf 29,5 Tage. Vollmondtage = Math.round(62 + 29,5·k):
// … 3, 33, 62, 92, 121, 151, 180 …; Neumondtage dazwischen (… 18, 47, 77, 106, 136, 165 …). Eine Phase gilt für den ganzen Tag
// samt der folgenden Nacht (die Vollmondnacht von Tag 62 ist die Nacht nach dem Abend von Tag 62, auch nach Mitternacht).
//
// Schnittstelle (andere Dateien lesen nur diese; immer mit typeof-Schutz abfragen):
//   STORY.moon.phase(day)     → 'new' | 'waxing_crescent' | 'first_quarter' | 'waxing_gibbous' | 'full' | 'waning_gibbous' | 'last_quarter' | 'waning_crescent'
//   STORY.moon.name(day)      → englischer Name für Figurenrede, z. B. 'waxing gibbous', 'full moon', 'new moon'
//   STORY.moon.isFull(day) / isNew(day)   genau der Vollmond-/Neumondtag
//   STORY.moon.light(day)     → beleuchteter Anteil 0…1 (0 Neumond, 1 Vollmond)
//   STORY.moon.waxing(day)    → true zwischen Neumond und Vollmond
//   STORY.moon.nextFull(day) / nextNew(day)   nächster Vollmond-/Neumondtag ab day (day selbst eingeschlossen)
//   STORY.moon.today(s)       → Phase des Spielstands, Nacht nach Mitternacht zählt zum Vortag (s.day, s.minutes)
//   STORY.moon.up(s)          → Mond steht über dem Horizont (Auf- und Untergang nach Phase, ohne Wetter und Tageslicht): Aufgang etwa
//                               06:00 bei Neumond, 12:00 im ersten Viertel, 18:00 bei Vollmond, 24:00 im letzten Viertel; zwölf Stunden oben
//                               (der Halbmond von Dmitris zweiter Nacht geht kurz nach Mitternacht unter, der Vollmond steht die ganze Nacht)
//   STORY.moon.visible(s)     → Mond steht am Himmel und ist zu sehen: Abend/Nacht, kein Neumond, über dem Horizont (up), Wetter klar
//                               (STORY.weather)
//   STORY.moon.shown(s)       → ein gemalter Mond passt ins Bild: visible und mehr als eine dünne Sichel (light ≥ 0,1, wie Dmitris
//                               „no moon, or none worth the name“). Sonst zeigen Nachtbilder ihre mondlose Fassung, wo es eine gibt
//                               (<datei>_nomoon.png, bgFile in _tail.html, OPEN O-190). Auch das ist keine Anzeige des Mondes.
// Kein Spielstand: alles ist aus dem Tag berechnet.
(function () {
  'use strict';
  if (typeof STORY === 'undefined' || STORY.moon) return;
  const ANCHOR = 62, CYCLE = 29.5;
  const mod = (a, n) => ((a % n) + n) % n;
  const fullAt = (k) => Math.round(ANCHOR + CYCLE * k), newAt = (k) => Math.round(ANCHOR + CYCLE * k + CYCLE / 2);
  const kNear = (day, off) => Math.round((day - ANCHOR - off) / CYCLE);
  const isFull = (day) => fullAt(kNear(day, 0)) === day;
  const isNew = (day) => newAt(kNear(day, CYCLE / 2)) === day;
  const frac = (day) => mod(day - ANCHOR, CYCLE) / CYCLE;            // 0 Vollmond, 0,5 Neumond
  const waxing = (day) => frac(day) > 0.5 && !isFull(day);
  const light = (day) => isFull(day) ? 1 : isNew(day) ? 0 : (1 + Math.cos(2 * Math.PI * frac(day))) / 2;
  const ORDER = ['full', 'waning_gibbous', 'last_quarter', 'waning_crescent', 'new', 'waxing_crescent', 'first_quarter', 'waxing_gibbous'];
  function phase(day) {
    day = Math.floor(Number(day) || 1);
    if (isFull(day)) return 'full';
    if (isNew(day)) return 'new';
    const f = frac(day), i = Math.round(f * 8) % 8;
    if (i === 0) return f < 0.5 ? 'waning_gibbous' : 'waxing_gibbous';    // nah am Vollmond, aber nicht der Tag
    if (i === 4) return f < 0.5 ? 'waning_crescent' : 'waxing_crescent';  // nah am Neumond, aber nicht der Tag
    return ORDER[i];
  }
  const NAMES = { full: 'full moon', new: 'new moon', waxing_crescent: 'waxing crescent', first_quarter: 'first quarter', waxing_gibbous: 'waxing gibbous',
    waning_gibbous: 'waning gibbous', last_quarter: 'last quarter', waning_crescent: 'waning crescent' };
  const next = (test) => (day) => { day = Math.floor(Number(day) || 1); for (let d = day; d < day + 31; d++) if (test(d)) return d; return null; };
  // Die Nacht nach Mitternacht gehört zum Vortag (bis 05:00), damit „die Vollmondnacht“ eine ganze Nacht ist
  const nightDay = (s) => (s && s.minutes != null && s.minutes < 5 * 60 && s.day > 1) ? s.day - 1 : (s ? s.day : 1);
  // Auf- und Untergang: Alter seit Neumond in Tagen (0 … 29,5) → Aufgang 06:00 + 24 h · Alter/Umlauf, zwölf Stunden über dem Horizont
  function up(s) {
    s = s || (typeof S !== 'undefined' ? S : null); if (!s || s.minutes == null) return false;
    const d = nightDay(s); if (isNew(d)) return false;
    const age = mod(frac(d) - 0.5, 1) * CYCLE, rise = 6 + 24 * age / CYCLE;
    return mod(s.minutes / 60 - rise, 24) < 12;
  }
  function visible(s) {
    s = s || (typeof S !== 'undefined' ? S : null); if (!s) return false;
    const m = s.minutes, dark = m != null && (m >= 19 * 60 || m < 5 * 60);
    if (!dark || phase(nightDay(s)) === 'new' || !up(s)) return false;
    try { if (STORY.weather && !STORY.weather.is(s, 'clear')) return false; } catch (e) {}
    return true;
  }
  const shown = (s) => { s = s || (typeof S !== 'undefined' ? S : null); return !!s && visible(s) && light(nightDay(s)) >= 0.1; };
  STORY.moon = { ANCHOR, CYCLE, phase, name: (day) => NAMES[phase(day)], isFull, isNew, light, waxing, nextFull: next(isFull), nextNew: next(isNew),
    today: (s) => phase(nightDay(s || (typeof S !== 'undefined' ? S : null))), up, visible, shown };
})();
