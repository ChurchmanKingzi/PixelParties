// ════════════════════════════════════════════════════════════════
//  PIXEL PARTIES — FRONT-END BUILD
//  Pre-compiles the public/*.jsx sources to plain JS in public/dist/
//  so the browser no longer ships Babel-standalone (~3 MB) nor pays
//  the client-side compile cost on every page load.
//
//  Scope model — one shared global scope (NO IIFE wrapping):
//  --------------------------------------------------------
//  In dev these files were loaded as <script type="text/babel">. Babel-
//  standalone's default presets downcompiled block scoping (let/const ->
//  var), so every top-level declaration became a global `var`/`function`
//  shared across all the scripts in one realm. That's load-bearing: most
//  cross-file sharing goes through `window.*`, but some top-level consts
//  are referenced cross-file as bare globals (e.g. SPARKLE_POSITIONS,
//  defined in app-shared and read in app-board). Redeclaring
//  `const { useState } = React` in every file doesn't collide because, as
//  `var`, redeclaration is legal.
//
//  An earlier version wrapped each file in its own IIFE to "reproduce
//  isolation" — but that ISOLATION never existed (the old path shared one
//  global scope), and the IIFE broke those bare-global cross-file refs
//  with "X is not defined". So we emit the compiled code at top level and
//  rely on `transform-block-scoping` (below) to keep all declarations as
//  hoisted `var`, matching the original runtime exactly.
//
//  Uses the SAME Babel the browser used (vendored in scripts/vendor),
//  so the transform output is identical to the old in-browser path.
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Babel = require('./vendor/babel.min.js');

// ★★ v1264 — NEU BAUEN NACH INHALT, NICHT NACH UHRZEIT.
// Anlass (22.9.): im hochgeladenen Build war `dist/app-board.js` VERALTET
// — sechs v1263-Fixes aus `app-board.jsx` fehlten im ausgelieferten
// Bundle (dieselbe Fehlerklasse wie v495, 18.8.). Das Sicherheitsnetz
// dagegen, `buildAll()` beim Serverstart, griff nicht: es entschied nach
// Aenderungszeit, und das Bundle war 9 s JUENGER als seine Quelle
// (Entpacken setzt Zeitstempel in Archivreihenfolge). Ein veraltetes
// Bundle mit frischem Zeitstempel ueberlebte damit jeden Neustart.
//
// Jetzt traegt jedes Bundle in Zeile 1 den Hash seiner Quelle
// (`/* pp-quelle sha1:… */`, fuer den Browser ein Kommentar). Gebaut
// wird, wenn das Bundle fehlt oder der Hash nicht zur Quelle passt —
// egal, welche Datei die juengere ist. Bundles ohne Kopfzeile (alles vor
// v1264) werden beim ersten Start einmal neu gebaut.
// `BUILD_FORMAT` hochzaehlen, wenn sich die Transformation aendert
// (Presets, Plugins, Optionen) — dann baut alles einmal neu.
const BUILD_FORMAT = 1;
function quellHash(src) {
  return crypto.createHash('sha1').update('fmt' + BUILD_FORMAT + '\n').update(src).digest('hex');
}
function kopfzeile(src) { return `/* pp-quelle sha1:${quellHash(src)} */\n`; }

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const DIST_DIR = path.join(PUBLIC_DIR, 'dist');

// Load order matters — app-shared defines the window.* API the rest
// consume; app-main mounts the React root last. Mirrors the old
// <script> order in index.html.
const ENTRIES = [
  'app-shared',
  'app-areas',            // v1410: Area-Hintergruende (Registry + Szenen)
  'app-screens',
  'app-booster',          // Boosterpacks: Shop-Reiter, Öffnung, Aufdecken
  'app-emotes',           // Emotes (Duell, Profil) und Titel am Namen
  'app-wheel',            // Glücksrad: Shop-Reiter „Wheel“ (Karten einsetzen, Dartpfeile, Gewinne)
  'app-player-profile',   // v1289: Spielerprofil-Popup
  'app-social',           // Who's Online, private Chats, Herausforderungen
  'app-puzzle',
  'app-deckbuilder',
  'app-board',
  'app-fx-0',
  'app-fx-1',
  'app-fx-2',
  'app-fx-3',
  'app-fx-4',
  'app-fx-5',
  'app-fx-6',
  'app-fx-7',
  'app-fx-8',
  'app-fx-9',
  'app-fx-10',
  'app-fx-11',
  'app-fx-12',
  'app-fx-13',
  'app-fx-14',
  'app-fx-15',
  'app-fx-16',
  'app-fx-17',
  'app-fx-18',
  'app-fx-19',
  'app-fx-20',
  'app-fx-21',
  'app-fx-22',
  'app-fx-23',
  'app-fx-24',
  'app-fx-25',
  'app-fx-26',
  'app-fx-27',
  'app-fx-28',
  'app-fx-29',
  'app-fx-30',
  'app-fx-31',
  'app-fx-32',
  'app-fx-33',
  'app-fx-34',
  'app-fx-36',
  'app-fx-37',
  'app-fx-38',
  'app-fx-40',
  'app-fx-41',
  'app-fx-43',
  'app-fx-45',
  'app-figur-schatten',   // Bodenschatten der Brettfiguren (Lage aus data/figur-schatten.json)
  'app-fx-46',
  'app-fx-44',
  'app-fx-47',
  'app-fx-48',
  'app-fx-49',
  'app-fx-50',
  'app-fx-51',
  'app-fx-52',
  'app-fx-53',
  'app-fx-54',
  'app-fx-55',
  'app-fx-56',
  'app-fx-57',
  'app-fx-58',
  'app-fx-59',
  'app-fx-60',
  'app-fx-61',
  'app-fx-63',
  'app-fx-62',
  'app-fx-64',
  'app-fx-65',
  'app-fx-66',
  'app-fx-69',
  'app-fx-70',
  'app-fx-67',
  'app-fx-68',
  'app-fx-71',
  'app-fx-72',
  'app-fx-73',
  'app-fx-74',
  'app-fx-75',
  'app-fx-76',
  'app-fx-77',
  'app-fx-78',
  'app-fx-79',
  'app-fx-80',
  'app-fx-81',
  'app-fx-82',
  'app-fx-83',
  'app-fx-84',
  'app-fx-85',
  'app-fx-86',
  'app-fx-87',
  'app-fx-88',
  'app-fx-89',
  'app-fx-90',
  'app-fx-91',
  'app-fx-92',
  'app-fx-93',
  'app-fx-94',
  'app-fx-95',          // Terror: Zähler-Plakette + Schreck beim Zählen
  'app-fx-96',          // Zähler-Plaketten auf Brettkarten (Bunny Bombs, Pythia, Carris …) + Anstieg/Verbrauch
  'app-fx-97',          // Salt Grappler: Knochenhand greift von oben nach dem Ziel (Stun)
  'app-fx-98',          // Salt Shark: Flosse + Haimaul beißt zu · Salt Worm: Salzregen + Heilblitz
  'app-fx-99',          // The Salt Dunes: Salzsturm fegt über das Brett (Treffer + Salzkuppeln)
  'app-fx-100',         // Echo, Child of the Salt Dunes: Schallzug zur Kopie + Schadensdämpfung am Helden
  'app-fx-101',         // Future Tech Mecha Pilot Heinz: Übertaktung der Ausrüstung (zweiter Lauf) + HP-Zuschlag am Helden
  'app-fx-102',         // Future Tech Laser Cannon: Laserstrahl vom Aufladen bis zum Einschlag
  'app-fx-103',         // Androphobia: Gedankenblasen mit Verbotszeichen über dem getroffenen Helden
  'app-fx-104',         // Demonic Invasion: Höllenriss nahe des Ziels, Horned Demons crashen hinein
  'app-fx-105',         // Epic Entrance: der Held springt, dreht sich um 180° und kracht kopfüber auf die Kreatur
  'app-fx-106',         // First Contact: dasselbe Höllenportal wie Demonic Invasion, aus dem die Kopien in ihre Support Zones strömen
  'app-fx-107',         // Embodiment of Aeterna: Beschwörung aus der Ablage (flashigere Necromancy: Blitz, Lichtschacht, Ringe, Sterne)
  'app-fx-108',         // Champion, the Eye of the Storm: Sturmwind-Blase um das Ziel, wenn Schaden durch zurückgemischte Karten sinkt
  'app-fx-109',         // Sacred Cattle: der Sprite des Rindes rammt das zu betäubende Ziel (Aufprall-Blitz, danach heim oder Auflösen)
  'app-fx-110',         // Reunion: warmes, fröhliches Wiedersehen der Creature-Familie (Ankunft je Creature + gemeinsame Schlussszene)
  'app-fx-111',         // Unholy Combination: dunkle Magie hüllt das Opfer ein, Idle→Idle-Verwandlung in die neue Creature
  'app-fx-112',         // Elixir of Rage: Idle-Sprite blinkt dunkelrot, Wut-Zeichen (#) auf dem Sprite, Dampfwolken darüber
  'app-fx-113',         // Search for the Leader: Clausss und Vullary fliegen kreuz und quer über das Feld und landen beim Ziel-Helden
  'app-fx-114',         // Anti Grav Trap: Schwerkraftfeld, Heil-Kreuze schweben auf, kippen rot und schlagen als Schaden ein
  'app-fx-115',         // Arms Trade: grüne Pixel-$ über dem alten Träger der Ausrüstung
  'app-fx-116',         // At the Source of the Light: riesige lila Lichtsäule aus der Feldmitte zur Oberkante
  'app-fx-117',         // Creepy Clown in the Box: der Clown schießt an einer Feder aus der Surprise Zone in den Angreifer, Aufprall mit Konfetti
  'app-fx-118',         // Experimentation: Werkzeuge bearbeiten die verdeckte Karte in der Bildmitte, weißes Aufleuchten bei einem Artifact
  'app-fx-119',         // Gloomy Village: die geopferte Creature wird grau und schlurft schwebend zum Ablagestapel
  'app-fx-120', 'app-fx-121', 'app-fx-122', 'app-fx-123', 'app-fx-124', 'app-fx-125', 'app-fx-126', 'app-fx-127', 'app-fx-128', 'app-fx-129', 'app-fx-130', 'app-fx-131', 'app-fx-132', 'app-fx-133', 'app-fx-134', 'app-fx-135', 'app-fx-136', 'app-fx-137', 'app-fx-138', 'app-fx-139', 'app-fx-140',         // Homecoming: ein Häuschen mit warmer Tür saugt die abgehende Kreatur heim
  'app-fx-143', 'app-fx-144', 'app-fx-141', 'app-fx-142',   // Beschwörungsszene je Creature: Relief-Zeichner, Kulissen, Motive, Rollenbuch (Reihenfolge wichtig)
  'app-fx-146',         // Tiefsee gegen Toras: Bandagen, Werwolf, Metallfedern, Tentakel, Critical Strike, Essenz, Deepsea Counter
  'app-fx-150',         // Tharx: Kriegshorn
  'app-fx-149',         // Bomblebee und Carpet Bomblebee: die Biene fliegt selbst zum Ziel
  'app-fx-148',         // Plant Golem: Rankenfesseln an der Figur des gesperrten Hero
  'app-fx-147',         // Weihnachtsduell: Feuersäulen von Dance of the Flame Pillars, Münzfontäne von Treasure Chest
  'app-fx-151',         // Talismans of Fate: ein Bild je aktivierbarem Effekt
  'app-fx-152',         // Tiered Spells: neun Zauberbilder
  'app-fx-153',         // Opfer-Auftritt: Comic-Tafel vor Beschwörungen, für die geopfert wurde
  'app-fx-154',         // Ancestral: Zauberbilder der Ahnen (Pinsel aus app-fx-152)
  'app-fx-155',         // Blut-Karten: Opfer, Blutrausch, Trank, Ritualzeichen, Altar
  'app-fx-156',         // Deepsea-Tausch: die Figur zerfließt zu Schleim, die nächste steht daraus auf
  'app-fx-145',         // Mut-Ants: Ei, Kokon, Geburt Formikaels, Geschosse (Galle, Harz, Stachel …), Ei-Risse
  'app-campaign',
  'app-academy-tutorial', // Tutorial-Duell der Academy: Rowans Gedanken, Merkzeile, Zielmarken
  'app-academy',          // Pixel Academy (Story-Kampagne im iframe, public/academy/)
  'app-arcade',           // Singleplayer-Auswahl und Arcade-Spiele (eigene Ordner unter arcade/, im iframe)
  'app-skilltest',        // Modus „Skill Test" (Lobby, Vorbereitung, Kampfanzeige)
  'app-main',
];

function srcPath(name) { return path.join(PUBLIC_DIR, name + '.jsx'); }
function outPath(name) { return path.join(DIST_DIR, name + '.js'); }

function compileOne(name) {
  const src = fs.readFileSync(srcPath(name), 'utf8');
  // `react` preset: JSX -> React.createElement. Modern syntax (optional
  // chaining, nullish, etc.) is intentionally left as-is for modern browsers.
  //
  // `transform-block-scoping` (let/const -> hoisted var) is REQUIRED: the
  // old in-browser `<script type="text/babel">` path used babel-standalone's
  // default presets, which downcompiled block scoping. Lots of the source
  // relies on that hoisting — e.g. a useCallback whose dependency array
  // references a `const` declared further down. With real block scoping
  // those forward references throw a temporal-dead-zone ReferenceError at
  // render ("Cannot access 'X' before initialization"). The plugin's default
  // (tdz: false) hoists them like the original path, so the behaviour matches.
  // It still handles loop-closure semantics correctly, so it's a safe match.
  const { code } = Babel.transform(src, {
    presets: ['react'],
    plugins: [require('./i18n/jsx-template').plugin(Babel), 'transform-block-scoping'],
    compact: false,
    comments: false,
    sourceType: 'script',
  });
  // Emit at top level (no IIFE) so all files share one global scope, the
  // way the old concatenated <script> realm did. block-scoping keeps every
  // declaration a hoisted `var`, so redeclarations across files are legal
  // and bare-global cross-file references resolve.
  const wrapped = kopfzeile(src) + `${code}\n`;
  fs.writeFileSync(outPath(name), wrapped);
  return wrapped.length;
}

// Recompile when the output is missing or was built from other source
// (v1264: content hash in line 1 instead of mtime — see top of file).
function needsBuild(name) {
  const o = outPath(name);
  if (!fs.existsSync(o)) return true;
  let erste = '';
  try {
    const fd = fs.openSync(o, 'r');
    const buf = Buffer.alloc(128);
    const n = fs.readSync(fd, buf, 0, 128, 0);
    fs.closeSync(fd);
    erste = buf.slice(0, n).toString('utf8').split('\n')[0];
  } catch (_) { return true; }
  const src = fs.readFileSync(srcPath(name), 'utf8');
  return erste !== kopfzeile(src).trimEnd();
}

function buildAll({ force = false, quiet = false } = {}) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  let built = 0;
  for (const name of ENTRIES) {
    if (!force && !needsBuild(name)) continue;
    const t = Date.now();
    const bytes = compileOne(name);
    built++;
    if (!quiet) {
      console.log(`[build] ${name}.js  ${(bytes / 1024).toFixed(0)} KB  (${Date.now() - t} ms)`);
    }
  }
  if (!quiet && built === 0) console.log('[build] up to date');
  // Doppelte Namen auf oberster Ebene überschreiben sich im geteilten globalen Raum (const → var) — laut warnen (der Test test/globale-namen.test.js schlägt dann fehl).
  try { const dop = require('./checks/globale-namen').doppelteNamen(PUBLIC_DIR, ENTRIES); if (dop.length) console.error('[build] WARNUNG: doppelte globale Namen (überschreiben sich!):\n  ' + dop.join('\n  ')); } catch (e) { /* Prüfung darf den Build nicht stören */ }
  // Motiv-Masken (Umbra/Stained Rare) als kompakte Binärdatei für den Client (public/cardgen/masks.bin)
  try { require('./grafik/build-masks.js').build({ quiet }); } catch (e) { console.warn('[build] masks.bin:', e.message); }
  return built;
}

// Rebuild a single file on change. Uses fs.watch (built-in) so dev
// keeps the edit-and-refresh loop without a separate watcher process.
function watch() {
  for (const name of ENTRIES) {
    let timer = null;
    fs.watch(srcPath(name), () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          const t = Date.now();
          const bytes = compileOne(name);
          console.log(`[build:watch] ${name}.js  ${(bytes / 1024).toFixed(0)} KB  (${Date.now() - t} ms)`);
        } catch (e) {
          console.error(`[build:watch] ${name} FAILED:`, e.message);
        }
      }, 80); // debounce editor double-writes
    });
  }
  console.log('[build] watching public/*.jsx for changes');
}

module.exports = { buildAll, watch, ENTRIES, DIST_DIR };

// CLI: `node scripts/build.js` (one-shot) or `--watch`.
if (require.main === module) {
  const force = process.argv.includes('--force');
  buildAll({ force });
  // Vorgebackene Stylesheets (public/style.hart.css) aktuell halten — braucht Playwright; ohne läuft das Spiel trotzdem (der Server liefert dann die ungebackene Quelle aus).
  try {
    const hart = require('./hart/build-css.js');
    const alt = hart.veraltet();
    if (alt.length) {
      console.log('[build] style.hart.css veraltet → backen …');
      const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'hart', 'build-css.js')], { stdio: 'inherit' });
      if (r.status !== 0) console.warn('[build] WARNUNG: style.hart.css konnte nicht gebacken werden (' + alt.join('; ') + ') — der Server liefert die ungebackene Quelle aus. Auf einem Rechner mit Playwright: node scripts/hart/build-css.js');
    }
  } catch (e) { console.warn('[build] style.hart.css-Prüfung übersprungen:', e.message); }
  if (process.argv.includes('--watch')) watch();
}
