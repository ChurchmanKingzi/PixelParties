'use strict';
// ═══════════════════════════════════════════
//  GETEILTER BAUSTEIN: Regie der Rettungs-Dashes (Spielgestalter 24.12.2026)
//
//  Gewünschter Ablauf: „Animation zur Creature beginnt. GLEICHZEITIG dasht Monia los und erreicht die Creature, während die Animation noch läuft. Um das Ziel bildet sich eine Schild-Blase.
//  Der Rest der Animation wird ausgespielt, die Creature ist sicher, DANN fliegt Monia langsamer zurück." — Martyry und Challenge genauso, nur dass der Anwender die Animation abbekommt.
//
//  1) RETTUNG (Cool Rescuer Monia, Cool Birthday Girl Monia). Die Skripte senden erst die Animation, warten, und teilen dann Schaden/Wirkung aus — erst dort öffnet sich Monias Fenster, die Animation
//     wäre also längst vorbei. Darum HÄLT die Regie die Bilder zurück (`halten`, aus `_broadcastEvent`), sobald eines auf eine Karte zielt, die eine Monia noch retten kann; die Wartezeiten des
//     Skripts laufen solange nur virtuell (`verzoegern`, aus `_delay`). Steht die Antwort fest, spielt `frei` alles im alten Takt ab — bei einer Annahme zusammen mit dem Dash (`play_schutz_dash`).
//     An der Reihenfolge der Regeln ändert sich nichts: dieselben Fenster, dieselben Fragen, nur die Bilder kommen später. Öffnet sich doch kein Fenster, laufen die Bilder an der nächsten Stelle ab,
//     die auf `frei` wartet (Schaden an einem Hero, eine andere Frage, Ende des Effekts); der Wächter (`WACHE_MS`) ist das Netz für alles Übrige.
//     Kommt das Fenster bei EINEM Ziel erst nach den Bildern, spielt die letzte Zonen-Animation der geretteten Karte mit dem Dash noch einmal.
//  1b) FLÄCHENSCHADEN (Spielgestalter 24.12.2026: „nach der Animation, aber VOR Schadenszahlen und anderem Feedback"). Sobald die Bilder auf ein ZWEITES Ziel zeigen (`flaecheErkennen`), wird nichts
//     mehr zurückgehalten: die Animation läuft, dann fragt `engine._moniaVorFlaeche` vor dem ersten Treffer, Monia fliegt von Creature zu Creature, jede bekommt ihre Blase. Die Blasen stehen noch, während
//     die Schadenszahlen erscheinen; danach platzen sie, und sie fliegt zurück. Karten mit eigenem Bild je Treffer (`nacheinander`: Kettenblitz, Ricochet …) laufen je Treffer wie 1).
//  2) UMLEITUNG (Martyry, Challenge). Das neue Ziel steht schon vor der Animation fest: `umleiten` merkt altes und neues Ziel; die Bilder, die auf das neue Ziel zeigen, werden auf den Platz des alten
//     umgeschrieben, und mit dem ersten rast der Anwender dorthin. Er steht vor dem Ziel, bekommt die Animation und den Treffer ab und fliegt danach zurück.
//
//  Einschlag: mit `play_schild_treffer` prallt der Angriff sichtbar an der Blase ab (jede Rettung, egal welches Bild die Karte hat), zeitgleich mit „0" bzw. Schadenszahlen.
//  Client: `play_schutz_dash` { id, art: 'schild'|'opfer', sourceOwner, sourceHeroIdx, ziele, flug } `play_schild_treffer` { id } und `play_schutz_dash_ende` { id, rueck, tot } (app-fx-140.jsx).
// ═══════════════════════════════════════════

const { PFEIL_SCHILD_EVENTE } = require('./_arrows-shared');
const { hatEffekt } = require('./_gained-effects-shared');

const FLUG_MS = 200;          // Monias Hinflug zum (ersten) Ziel (1 Bild Hocke, 5 Bilder Flug; Spielgestalter 24.12.2026: 430 und 300 waren zu langsam)
const FLUG_WEITER_MS = 140;   // je weiterem Ziel derselben Rettung
const VORLAUF_MAX = 260;      // so weit darf der Angriff höchstens hinter dem Dash starten, damit der Retter vor dem Einschlag da ist
const FLUG_FLAECHE_MS = 140;  // Flächenschaden: von Creature zu Creature (4 Bilder)
const BLASE_FERTIG_MS = 70;   // nach der Ankunft: die Blase ist groß genug für den Einschlag
const BLASE_STEHT_MS = 200;   // … so lange steht die letzte Blase, bevor die Schadenszahlen kommen
const PRALL_MS = 500;         // Aufprall auf der Blase (`play_schild_treffer`) bis zum Rückflug: so lange läuft das Bild des Einschlags aus
const NACHLAUF_MS = 800;      // Martyry/Challenge: Rest der Animation nach dem Treffer
const RUECK_MS = 300;         // Monias Rückflug, weiter langsamer als der Hinflug
const OPFER_FLUG_MS = 430, OPFER_RUECK_MS = 750;   // Martyry/Challenge
const WACHE_MS = 160;         // so lange (echte Zeit) ohne Fortschritt darf ein Puffer liegen bleiben
const VIRTUELL_MAX = 5000;
const BILD = /^play_.*(animation|_beam|_volley|_burst|_barrage|_swarm|_rush|_wurf|_catapult|_clash|_contact)$|^(camera_flash|flashbang_screen)$/;

const stumm = (engine) => engine._fastMode || engine._inMctsSim || engine._aborted;
const istBild = (event) => PFEIL_SCHILD_EVENTE.has(event) || BILD.test(event) || !!FORM[event];
const warte = (engine, ms) => (ms > 0 ? engine._delay(ms) : Promise.resolve());

// Bilder, die ihr Ziel anders nennen als `targetOwner`/`targetHeroIdx`/`targetZoneSlot`. Fehlt ein Angriffsbild hier, läuft es VOR Monias Ankunft ab, und ihre Blase steht hinterher um nichts:
// der Angriff scheint zu verpuffen (Spielgestalter 24.12.2026). Neue Ereignisse mit Ziel: hier eintragen.
const FORM = {};
for (const [form, namen] of Object.entries({
  platz: 'play_zone_animation punch_impact boulder_fall burning_finger_slash red_lightning_rain dark_control baihu_petrify play_anti_grav play_demonic_invasion',   // { owner, heroIdx, zoneSlot }
  to: 'play_puppet_laser play_firework_cannon play_laser_cannon_shot play_catapult_shot play_sand_spit play_cattle_ram play_salt_grappler_grab play_salt_shark_bite play_moana_storm play_phoenix_cannon play_slime_effect play_creepy_clown',
  target: 'play_stampede',
  tgt: 'play_arrow_salvo',
  tgtFlach: 'qinglong_lightning',
  flach: 'eraser_beam punch_box_animation',
  liste: 'butterfly_cloud_animation play_bullet_storm play_heinz_laser',   // { targets: [{ owner, heroIdx, zoneSlot }] }
})) for (const n of namen.split(' ')) FORM[n] = form;
const ort = (o, h, z) => (Number.isInteger(o) && h >= 0 ? { owner: o, heroIdx: h, zoneSlot: z >= 0 ? z : -1 } : null);
const ortVon = (x) => (x ? ort(x.owner, x.heroIdx, x.zoneSlot ?? x.slotIdx) : null);

/** Wohin zeigt dieses Bild? [{ owner, heroIdx, zoneSlot }] (Hero: zoneSlot −1), leer = kein Ziel. */
function zieleVon(event, d) {
  if (!d || d.zoneType || d.targetZoneType || d.permId) return [];
  const f = FORM[event];
  const z = f === 'liste' ? (d.targets || []).map(ortVon) : [f === 'platz' ? ortVon(d) : f === 'tgtFlach' ? ort(d.tgtOwner, d.tgtHeroIdx, d.tgtZoneSlot) : f && f !== 'flach' ? ortVon(d[f]) : ort(d.targetOwner, d.targetHeroIdx, d.targetZoneSlot)];
  return z.filter(Boolean);
}
const zielVon = (event, d) => { const z = zieleVon(event, d); return z.length === 1 ? z[0] : null; };
/** Dasselbe Bild mit anderem Ziel. */
function mitZiel(event, d, z) {
  const f = FORM[event], o = { owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.zoneSlot };
  if (f === 'platz') return { ...d, ...o };
  if (f === 'to' || f === 'target') return { ...d, [f]: { ...d[f], ...o } };
  if (f === 'tgt') return { ...d, tgt: { ...o, kind: z.zoneSlot >= 0 ? 'creature' : 'hero' } };
  if (f === 'tgtFlach') return { ...d, tgtOwner: z.owner, tgtHeroIdx: z.heroIdx, tgtZoneSlot: z.zoneSlot };
  return { ...d, targetOwner: z.owner, targetHeroIdx: z.heroIdx, targetZoneSlot: z.zoneSlot >= 0 ? z.zoneSlot : undefined };
}
const platz = (z) => `${z.owner}-${z.heroIdx}-${z.zoneSlot}`;
const karteAuf = (engine, z) => (z.zoneSlot < 0 ? null : engine.cardInstances.find(c => c.zone === 'support' && !c.faceDown && c.heroIdx === z.heroIdx && c.zoneSlot === z.zoneSlot && engine.physicalSide(c) === z.owner)) || null;

/** Kann eine Monia diese Karte vor dem LAUFENDEN Effekt noch retten? (nur Voraussetzungen, keine Frage) */
function rettbar(engine, inst) {
  const name = inst && engine._effectSourceName();
  // Nur Effekte des GEGNERS der Karte: bei eigenen (Beschwörung, Stärkung …) fragt fast nie jemand, das Zurückhalten verschöbe nur ihre Bilder. Rettet die Rescuer Monia doch, spielt die Animation noch einmal.
  if (!name || !engine._gateQuelleIstGegner(inst.controller ?? inst.owner)) return false;
  if (require('./_monia-geburtstag-shared').kannRetten(engine, inst)) return true;
  const R = require('./_monia-shared');
  const entschieden = (engine.gs._moniaAngebote || []).filter(a => a.key === name);
  if (entschieden.some(a => a.seite != null)) return !engine._schutzGezeigt?.has(inst.id);   // angenommen: sie dasht auch zur nächsten Creature dieses Effekts
  for (const pi of engine.gs.players.keys()) {
    if (entschieden.length) return false;   // abgelehnt
    if (engine.heroesControlledBy(pi).some(({ physOwner, heroIdx, hero }) => hatEffekt(hero, 'Cool Rescuer Monia') && hero.hp > 0 && !engine._isHeroEffectSilenced?.(physOwner, heroIdx)) && R.kostenZahlbar(engine, pi)) return true;
  }
  return false;
}

// ── 1) Rettung ──────────────────────────────────────────────────────────

/** Aus `_broadcastEvent`: hält das Bild zurück (true) oder schreibt es für eine Umleitung um (Objekt) oder lässt es laufen (null). */
function bild(engine, event, data, opts) {
  if (stumm(engine) || !istBild(event)) return null;
  if (!engine._schutzSendet && flaecheErkennen(engine, event, data, opts)) return true;
  const S = engine._schutzHalt;
  if (S && !S.pause) { S.puffer.push({ t: S.uhr, event, data, opts }); wache(engine, S); return true; }
  if (engine._schutzSendet) return null;
  const z = zielVon(event, data), laser = event === 'play_heinz_laser';
  if (!z) return null;
  const um = laser ? null : umgeschrieben(engine, event, data, opts, z);   // der Laser hat seinen eigenen Takt nach echter Uhr (_heinz-laser-shared.js)
  if (um) return um;
  if (z.zoneSlot < 0 || S || engine._schutzFlaeche) return null;
  if (event === 'play_zone_animation') (engine._schutzLetztes || (engine._schutzLetztes = new Map())).set(platz(z), { event, data, opts });
  let ja = false;
  try { ja = rettbar(engine, karteAuf(engine, z)); } catch { ja = false; }
  if (!ja) return null;
  const neu = engine._schutzHalt = { puffer: [{ t: 0, event, data, opts }], uhr: 0, pause: 0, timer: null, deckel: laser ? require('./_heinz-laser-shared').TREFFER_MS : Infinity };   // Laser: die übrigen Bilder der Attack entfallen, ihre Pausen zählen nicht
  wache(engine, neu);
  return true;
}

/**
 * Zeigen die Bilder seit dem letzten Treffer auf ein ZWEITES Ziel, ist es ein Flächenschlag: Zurückgehaltenes läuft los. true = dieses Bild folgt gleich selbst (im alten Abstand
 * zum ersten; die nächste Wartezeit des Skripts verlängert sich um denselben Betrag, `_schutzSchuld`).
 */
function flaecheErkennen(engine, event, data, opts) {
  if (engine._schutzFlaeche || engine._schutzHalt?.pause) return false;
  const ziele = zieleVon(event, data).filter(z => z.zoneSlot >= 0 || engine._gateQuelleIstGegner(z.owner));   // Bilder auf eigene Heroes zählen nicht (Wirk-Animation)
  if (!ziele.length) return false;
  for (const z of ziele) (engine._schutzPlaetze || (engine._schutzPlaetze = new Set())).add(platz(z));
  if (engine._schutzPlaetze.size < 2) return false;
  engine._schutzFlaeche = true;
  const S = engine._schutzHalt;
  if (!S) return false;
  engine._schutzHalt = null; clearTimeout(S.timer);
  const spaeter = (t, ev, d, o) => { const los = () => { if (engine._aborted) return; engine._schutzSendet = true; try { engine._broadcastEvent(ev, d, o); } finally { engine._schutzSendet = false; } }; if (t > 0) setTimeout(los, t); else los(); };
  for (const b of S.puffer) spaeter(b.t, b.event, b.data, b.opts);
  if (!(S.uhr > 0)) return false;
  spaeter(S.uhr, event, data, opts);
  engine._schutzSchuld = (engine._schutzSchuld || 0) + S.uhr;
  return true;
}
/** Der Schlag trifft sicher mehrere Ziele (Engine, vor den Bildern). */
function flaeche(engine) { if (!stumm(engine)) engine._schutzFlaeche = true; }
/** Ein Treffer ist gefallen: die nächsten Bilder gehören zum nächsten. */
function treffer(engine) { if (engine._schutzPlaetze || engine._schutzFlaeche) { engine._schutzPlaetze = null; engine._schutzFlaeche = false; } }

/** Netz: läuft das Skript weiter, ohne dass je eine wartende Stelle kommt, spielen die Bilder von selbst ab. */
function wache(engine, S) {
  clearTimeout(S.timer);
  S.timer = setTimeout(() => { if (engine._schutzHalt === S && !S.pause) frei(engine).catch(() => {}); }, WACHE_MS);
  if (S.timer.unref) S.timer.unref();
}

/** Aus `_delay`: true = die Wartezeit wurde nur gebucht (die Bilder liegen noch im Puffer). */
function verzoegern(engine, ms) {
  const S = engine._schutzHalt;
  if (!S || S.pause) return false;
  if (S.uhr + ms > VIRTUELL_MAX) return false;
  S.uhr = Math.min(S.deckel, S.uhr + Math.max(0, ms || 0));
  wache(engine, S);
  return true;
}

/** Monias Frage und Zahlung laufen in echter Zeit, die zurückgehaltenen Bilder warten solange. */
async function waehrendFrage(engine, fn) {
  const S = engine._schutzHalt;
  if (!S) return fn();
  S.pause++; clearTimeout(S.timer);
  try { return await fn(); } finally { S.pause--; if (!S.pause && engine._schutzHalt === S) wache(engine, S); }
}

/** Monias Karteneinblendung beginnt: ihre Figur steht davor, bis sie losfliegt. */
const auftreten = (engine, seite, heroIdx) => engine._broadcastEvent('play_schutz_dash_vor', { sourceOwner: seite, sourceHeroIdx: heroIdx });

/** Eine angenommene Rettung vormerken; `frei` spielt sie (mehrere Ziele derselben Monia = eine Rundreise). Je Effekt und Karte nur einmal. */
function vormerken(engine, monia, inst) {
  if (stumm(engine) || !inst || inst.zone !== 'support') return;
  const gezeigt = engine._schutzGezeigt || (engine._schutzGezeigt = new Set());
  if (gezeigt.has(inst.id)) return;
  gezeigt.add(inst.id);
  const liste = engine._schutzRettungen || (engine._schutzRettungen = []);
  let r = liste.find(x => x.seite === monia.seite && x.heroIdx === monia.heroIdx);
  if (!r) liste.push(r = { seite: monia.seite, heroIdx: monia.heroIdx, name: monia.name, ziele: [] });
  const z = { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
  if (!r.ziele.some(x => platz(x) === platz(z))) r.ziele.push(z);
}

const vorgemerkt = (engine, inst) => (engine._schutzRettungen || []).some(r => r.ziele.some(z => z.owner === engine.physicalSide(inst) && z.heroIdx === inst.heroIdx && z.zoneSlot === inst.zoneSlot));

/** Zurückgehaltene Bilder abspielen, bei vorgemerkten Rettungen zusammen mit dem Dash. Ohne beides: nichts. */
async function frei(engine, vorFlaeche = false) {
  const S = engine._schutzHalt, R = engine._schutzRettungen;
  if (stumm(engine) || S?.pause || (!S && !R?.length)) return;   // in einer Simulation bleibt der Puffer der echten Partie liegen
  engine._schutzHalt = null; engine._schutzRettungen = null;
  if (S) clearTimeout(S.timer);
  let puffer = S ? S.puffer : [], uhr = S ? S.uhr : 0;
  if (R?.length && !puffer.length && !engine._schutzFlaeche && R.flatMap(r => r.ziele).length === 1) puffer = R.flatMap(r => r.ziele).map(z => engine._schutzLetztes?.get(platz(z))).filter(Boolean).map(b => ({ t: 0, ...b }));   // Bilder schon vorbei: die Animation am Ziel noch einmal
  const pfeile = R?.length ? engine._pfeilSchild : null;   // Attack mit Pfeilen: ihre Standardbilder liegen beim Pfeilschild, und auf eine gerettete Creature fliegt keine Salve
  if (pfeile?.aktiv && !puffer.length && !vorFlaeche && pfeile.puffer.length) {
    const t0 = pfeile.puffer[0][3];
    puffer = pfeile.puffer.map(([event, data, opts, t]) => ({ t: t - t0, event, data, opts }));
    uhr = Math.min(1500, puffer[puffer.length - 1].t + 350);
    pfeile.puffer = []; pfeile.aktiv = false; pfeile.fertig = true;
  } else if (R?.length && puffer.length && !(uhr > 0)) uhr = 300;   // noch einmal gespielt oder ohne Wartezeit: der Einschlag eines Zonenbilds liegt etwa hier
  const danach = !puffer.length && (vorFlaeche || engine._schutzFlaeche || (R || []).some(r => r.ziele.length > 1)), weiter = danach ? FLUG_FLAECHE_MS : FLUG_WEITER_MS;   // Flächenschaden: die Animation ist vorbei, die Zahlen kommen erst nach der letzten Blase
  // Der Einschlag: das erste Zonenbild, das einem Geschoss/Angriff nachfolgt (Icebolt: `ice_encase` nach dem Flug), sonst der Augenblick, in dem das Skript den Schaden austeilt.
  const einschlag = R?.length ? puffer.find(b => b.t > 0 && b.t < uhr && FORM[b.event] === 'platz' && zieleVon(b.event, b.data)[0]?.zoneSlot >= 0) : null;
  const treff = einschlag ? einschlag.t : uhr;
  let flug = 0, vorlauf = 0;
  const ids = [];
  for (const r of (R || [])) {
    const id = engine._schutzNr = (engine._schutzNr || 0) + 1;
    ids.push(id);
    const f = FLUG_MS + (r.ziele.length - 1) * weiter;
    flug = Math.max(flug, f);
    engine._broadcastEvent('play_schutz_dash', { id, art: 'schild', sourceOwner: r.seite, sourceHeroIdx: r.heroIdx, ziele: r.ziele, flug: FLUG_MS, weiter, cardName: r.name });
  }
  if (ids.length && uhr > 0) vorlauf = Math.max(0, Math.min(VORLAUF_MAX, FLUG_MS + BLASE_FERTIG_MS - treff));
  await warte(engine, vorlauf);
  let t = 0;
  const zeige = (b) => { if (engine._aborted) return; engine._schutzSendet = true; try { engine._broadcastEvent(b.event, b.data, b.opts); } finally { engine._schutzSendet = false; } };
  for (const b of puffer) {
    if (ids.length && b.t > treff) { const u = setTimeout(zeige, b.t - treff, b); if (u.unref) u.unref(); continue; }   // Bilder nach dem Einschlag laufen neben „0" und Aufprall weiter
    if (b.t > t) { await warte(engine, b.t - t); t = b.t; }
    zeige(b);
  }
  await warte(engine, treff - t);
  if (!ids.length) return;
  const senden = (event, mehr) => { if (!engine._aborted) for (const id of ids) engine._broadcastEvent(event, { id, ...mehr }); };
  const spaeter = (ms, event, mehr) => { const t = setTimeout(() => senden(event, mehr), ms); if (t.unref) t.unref(); };
  await warte(engine, flug + (danach ? BLASE_STEHT_MS : BLASE_FERTIG_MS) - vorlauf - treff);
  // Der Einschlag prallt sichtbar an der Blase ab, im selben Augenblick fallen „0" und (Fläche) die Schadenszahlen: darum läuft der Effekt hier schon weiter, der Rückflug kommt per Uhr.
  senden('play_schild_treffer');
  const hagel = danach && engine._pfeilSchild?.aktiv ? [450, 900, 1350] : [];   // Pfeilsalve/Kugelhagel kommt erst mit dem ersten Treffer: die Blasen stehen bis zum Ende
  hagel.forEach(ms => spaeter(ms, 'play_schild_treffer'));
  spaeter(PRALL_MS + (hagel.length ? 1350 : Math.min(600, Math.max(0, (puffer[puffer.length - 1]?.t || 0) - treff))), 'play_schutz_dash_ende', { rueck: RUECK_MS });
}

// ── 2) Umleitung ────────────────────────────────────────────────────────

/**
 * Martyry/Challenge: ab jetzt bekommt der Anwender (Brettseite `seite`, Held `heroIdx`) die Bilder des laufenden Effekts am Platz des ursprünglichen Ziels `selected` ab.
 * `danach`: Bild, das nach dem Treffer am geretteten Ziel erscheint ({ type }).
 */
function umleiten(engine, seite, heroIdx, selected, cardName, danach = null) {
  if (stumm(engine) || !selected || !(selected.heroIdx >= 0)) return;
  if (engine._schutzUmleitung) umleitungZu(engine);
  engine._schutzUmleitung = { von: { owner: selected.owner, heroIdx: selected.heroIdx, zoneSlot: selected.type === 'hero' ? -1 : (selected.slotIdx ?? -1) }, seite, heroIdx, cardName, danach, id: 0, start: 0, atem: false, timer: null };
}

function losfliegen(engine, U) {
  U.id = engine._schutzNr = (engine._schutzNr || 0) + 1;
  U.start = Date.now();
  engine._broadcastEvent('play_schutz_dash', { id: U.id, art: 'opfer', sourceOwner: U.seite, sourceHeroIdx: U.heroIdx, ziele: [U.von], flug: OPFER_FLUG_MS, cardName: U.cardName });
}

function umgeschrieben(engine, event, data, opts, z) {
  const U = engine._schutzUmleitung;
  if (!U || z.zoneSlot >= 0 || z.owner !== U.seite || z.heroIdx !== U.heroIdx) return null;
  const neu = mitZiel(event, data, U.von);
  if (!U.id) { losfliegen(engine, U); U.atem = true; }
  else if (!U.atem) { umleitungNachlauf(engine, U, 2500); return { data: neu }; }
  // Erstes Bild (und alles im selben Atemzug): ein kurzer Vorlauf, damit der Anwender vor dem Einschlag steht; die nächste Wartezeit des Skripts verlängert sich darum (`vorlaufSchuld`).
  setTimeout(() => { if (engine._aborted) return; engine._schutzSendet = true; try { engine._broadcastEvent(event, neu, opts); } finally { engine._schutzSendet = false; } }, VORLAUF_MAX);
  umleitungNachlauf(engine, U, 6000);
  return true;
}

/** Aus `_delay`: um wie viel verlängert sich die nächste Wartezeit? */
function vorlaufSchuld(engine) {
  const U = engine._schutzUmleitung;
  if (!U?.atem) return 0;
  U.atem = false;
  return VORLAUF_MAX;
}

function umleitungNachlauf(engine, U, ms) {
  clearTimeout(U.timer);
  U.timer = setTimeout(() => { if (engine._schutzUmleitung === U) umleitungZu(engine); }, ms);
  if (U.timer.unref) U.timer.unref();
}

/** Vor dem Schaden an diesem Hero: er muss am Ziel angekommen sein (auch wenn der Effekt gar keine Animation hat). */
async function vorTreffer(engine, hero) {
  const U = engine._schutzUmleitung;
  if (!U || stumm(engine) || engine.gs.players[U.seite]?.heroes?.[U.heroIdx] !== hero) return;
  if (!U.id) losfliegen(engine, U);
  await warte(engine, U.start + OPFER_FLUG_MS - Date.now());
}
/** Nach dem Schaden (das Zucken am Ziel macht der Client selbst): Nachlauf und Rückflug; ein weiterer Treffer desselben Effekts verlängert ihn. */
function nachTreffer(engine, hero) {
  const U = engine._schutzUmleitung;
  if (!U?.id || stumm(engine) || engine.gs.players[U.seite]?.heroes?.[U.heroIdx] !== hero) return;
  umleitungNachlauf(engine, U, hero.hp > 0 ? NACHLAUF_MS + 300 : 420);
}

function umleitungZu(engine) {
  const U = engine._schutzUmleitung;
  if (!U) return;
  engine._schutzUmleitung = null;
  clearTimeout(U.timer);
  if (!U.id || stumm(engine)) return;
  engine._broadcastEvent('play_schutz_dash_ende', { id: U.id, rueck: OPFER_RUECK_MS, tot: !(engine.gs.players[U.seite]?.heroes?.[U.heroIdx]?.hp > 0) });
  if (U.danach) engine._broadcastEvent('play_zone_animation', { ...U.danach, ...U.von });
}

/** Ende der äußersten Auflösung (`_flushSurpriseDrawChecks`): nichts bleibt liegen. */
async function effektEnde(engine) {
  if (stumm(engine)) return;
  await frei(engine);
  engine._schutzLetztes = null; engine._schutzGezeigt = null;
  treffer(engine);
  const U = engine._schutzUmleitung;
  if (!U) return;
  if (U.timer && U.id) return;        // Rückflug läuft schon an
  if (!U.id) losfliegen(engine, U);   // Effekt ohne Bild und ohne Schaden: der Anwender wirft sich trotzdem sichtbar davor
  umleitungNachlauf(engine, U, NACHLAUF_MS);
}

module.exports = { bild, flaeche, treffer, rettbar, vorgemerkt, verzoegern, waehrendFrage, auftreten, vormerken, frei, umleiten, vorlaufSchuld, vorTreffer, nachTreffer, effektEnde, istBild, zielVon, zieleVon, FORM, FLUG_MS, NACHLAUF_MS, RUECK_MS };
