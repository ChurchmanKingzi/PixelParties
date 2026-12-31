// MOE WARS: Takt, Zustände (Titel, Spiel, Dialog, Wahl, Pause, Ende), Steuerung und Ton.
// Aufbau: spiel.js Kern · gegner.js / bosse.js Verhalten · level.js Stufen · upgrades.js Verbesserungen · story.js Dialoge · ablauf.js roter Faden ·
// zeichnen.js Anzeige. Testhilfe in der Adresse: ?stage=1…7 (startet dort, mit passenden Verbesserungen), &god (unverwundbar).
import { Eingabe } from '../../shared/eingabe.js';
import { ladeSchrift, umbruch, breite } from '../../shared/schrift.js';
import { Dialog } from '../../shared/dialog.js';
import { klang, musik, musikZeit, verlassen, menueOffen, freigabe, abschluss, abspann } from '../../shared/bruecke.js';
import { KlangBank } from '../../shared/klang.js';
import { Spiel, B, H, DT, TITEL_SAAT } from './spiel.js';
import { ablauf } from './ablauf.js';
import { STUFEN } from './level.js';
import { UPGRADES, POOLS, sauber } from './upgrades.js';
import { FIGUREN, SZENEN, SPRUECHE } from './story.js';
import { ladebild } from '../../shared/ladebild.js';
import { Vorspann } from './vorspann.js';
import * as Z from './zeichnen.js';

const leinwand = document.getElementById('feld'), g = leinwand.getContext('2d', { alpha: false });
const ein = new Eingabe(window), dialog = new Dialog(FIGUREN), adr = new URLSearchParams(location.search);
const BEST = 'pp_arcade_moe_wars';
const best = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch (e) { return {}; } };
const merke = (o) => { try { localStorage.setItem(BEST, JSON.stringify({ ...best(), ...o })); } catch (e) { /* ohne Speicher */ } };

{ const b = best(); if (b.frei != null && b.v !== 2) merke({ frei: [0, 1, 2, 4, 6][b.frei] || 0, v: 2 }); else if (b.v !== 2) merke({ v: 2 }); }      // früher fünf Stufen, jetzt sieben

// Größe der Fläche: Skript in index.html (steht vor allem anderen fest)

// ── Ton: Ereignis des Kerns → eigener Klang (tools/klaenge.py): [Name, laut, Tonhöhe, Mindestabstand ms] ──
const bank = new KlangBank('moe-wars');
const TON = {
  schuss: ['schuss', .34], schussHelferin: ['schuss_helferin', .16], schussKatze: ['schuss_katze', .5, 1.04, 170], schussHund: ['schuss_hund', .6, 1.05, 120], schussHase: ['schuss_hase', .28, 1, 130], schussGegner: ['schuss_boss', .5, 1, 60], muster: ['muster', .7, 1, 120],
  vogel: ['vogel', .75, 1, 160], schwarm: ['vogel', .9, .92], katzen: ['katzen', 1], phoenix: ['feuer', .9], zuender: ['zuender', .4, 1, 120], explosion: ['explosion', 1.1, 1, 60], warnung: ['warnung', .45, 1, 90],
  treffer: ['treffer', .55], trefferBoss: ['treffer', .55, .9, 50], einschlag: ['einschlag', 1, 1, 80], bluete: ['bluete', .7, 1, 50], bossBesiegt: ['tod_boss', 1.5],
  verletzt: ['verletzt', 1.4], tot: ['tod_boss', 1.2, 1.2], beute: ['bombe_beute', .8], heilen: ['heilen', 1.1], beuteFaellt: ['beute_faellt', .7], bombeLos: ['bombe_los', .8], moe: ['moe_explosion', 1.7], upgrade: ['upgrade', 1.1],
  licht: ['licht', 1], lichtAus: ['licht', .6, .7], dunkel: ['dunkel', .8], showHerz: ['show', .5, 1, 90], showKanone: ['kanone', .9, 1, 90], megu: ['show', .6, .84, 90], buch: ['buch', .9],
  zugabe: ['tod_fan', 1.5, 1.1], streif: ['licht', .45, 1.7, 90], eep: ['eep', 1.2, 1.5], kreuz: ['aufprall', .9, 1.5, 60], frei: ['bombe_beute', 1.2], kreischt: ['kreischt', 1.6], gesperrt: { spiel: 'ui_error', volume: 1 }, knall: ['kanone', .4, 1.7, 80], teilt: ['bluete', .4, 1.5, 70], taenzer: ['bluete', 1, .8, 60],
  schussFan: ['schuss_fan', .7, 1, 80], fanPlatzt: ['kanone', 1.1, .8], stottern: ['stottern', 1, 1, 90], absturz: ['absturz', 1.5],
  anlauf: ['anlauf', .8], ramme: ['ramme', 1.2], aufprall: ['aufprall', 1.1], sturz: ['zisch', 1.6, .45], aufprallFern: ['aufprall', .7, .6],
  fluchtief: ['explosion', .8, .7], abflug: ['abflug', 1.3, 1, 200], kanone: ['kanone', .8, 1.1, 60], aufladen: ['aufladen', 1.5], phoenixGross: ['phoenix_gross', 1.7], schildAuf: ['schild', 1.3], sturzflug: ['ramme', 1.4, .6], zerschellt: ['zerschellt', 1.9], keucht: ['keuchen', 1], verwandelt: ['verwandlung', 1.3], zurueck: ['verwandlung', 1.2, 1.2], platzt: ['kanone', .9, 1.3], fluch: ['fluch', 1.6], altert: ['altern', 1.3], federn: ['federn', 1.1],
  phoenixRuf: { spiel: 'phoenix_cry', volume: 1, rate: 1.15 },      // Klang des Hauptspiels
};
const TOD = { katze: ['tod_katze', .85, 1, 90], katzeRot: ['tod_katze', .85, 1.08, 90], katzeGold: ['tod_katze', .9, .96, 90], katzeNacht: ['tod_katze', .95, .9, 90], hund: ['tod_hund', .95, 1, 90], hase: ['tod_hase', .8, 1, 90], vogel: ['tod_vogel', .6, 1, 90], phoenix: ['tod_phoenix', 1.3], zuschauer: ['tod_fan', .9, 1.3], fan: ['tod_fan', 1.6] };
const vorspann = new Vorspann(FIGUREN, dialog, (n, o) => bank.spiele(n, o));
const wutTon = () => { bank.spiele('explosion', { laut: 1.3, rate: .7 }); bank.spiele('ramme', { laut: 1, rate: .8 }); };
function spieleToene(s) {
  for (const e of s.ereignisse) {
    const t = e.name === 'besiegt' ? TOD[e.typ] : TON[e.name]; if (!t) continue;
    if (t.spiel) klang(t.spiel, t); else bank.spiele(t[0], { laut: t[1], rate: t[2] || 1, dedupe: t[3], x: e.x == null ? 0 : e.x / B * 2 - 1 });
  }
  s.ereignisse.length = 0;
}

// ── Zustände ──
let bombeGewuenscht = false, sperre = 0;      // sperre: Sekunden, in denen ein frisch geöffnetes Fenster noch keine Eingabe nimmt
let zustand = 'titel', spiel = null, faden = null, wunsch = null, uhr = 0, einbl = null, einblUhr = 0, stand = null, nr = 0, zeit = 0, knoepfe = [], start = 0, pauseVon = null, ende = null, endeUhr = 0;
const buehne = new Spiel({ saat: TITEL_SAAT });     // Kulisse des Titelbilds; Molinda fliegt darin frei herum
buehne.spieler.y = 160; buehne.spieler.blick = buehne.spieler.ziel = 2; buehne.titel = true;      // im Titel schaut sie zum Betrachter

let gesehen = new Set();      // Gespräche dieses Durchlaufs; beim neuen Versuch einer Stufe entfallen die bekannten vor dem Boss
function neuesSpiel(ab, st, vorwahl) {
  if (!st) gesehen = new Set();
  Z.ladeHimmel(STUFEN[ab].farbe); if (STUFEN[ab + 1]) Z.ladeHimmel(STUFEN[ab + 1].farbe);
  const upg = sauber(st ? st.upg : best().upg);
  if (!st && !vorwahl) for (let i = 0; i < ab; i++) upg[i] = upg[i] || POOLS[i][0];      // Testeinstieg (?stage=)
  spiel = new Spiel({ saat: (Date.now() & 0xffffff) || 1, upg, punkte: st ? st.punkte : 0, helferin: st ? st.helferin : ab >= 2, unverwundbar: adr.has('god') });
  if (st) { spiel.spieler.bomben = Math.max(3, st.bomben); spiel.spieler.herzen = Math.max(3, st.herzen); }
  faden = ablauf(spiel, ab, !!vorwahl, !!st, new Set(gesehen)); einbl = null; ende = null; zustand = 'spiel'; weiter();
}
/** Nächsten Wunsch des Fadens holen; Sofort-Wünsche (Musik, Einblendung, Speicherpunkt) gleich abarbeiten. */
function weiter(antwort) {
  for (;;) {
    const r = faden.next(antwort); antwort = undefined;
    if (r.done) return;
    const w = r.value;
    if (typeof w === 'object') {
      if (w.titel) { einbl = { titel: w.titel, unter: w.unter, dauer: w.boss ? 1.8 : 2.6 }; einblUhr = 0; continue; }
      if (w.stand != null) { const p = spiel.spieler; stand = { n: w.stand, upg: { ...spiel.upg }, punkte: spiel.punkte, bomben: p.bomben, herzen: p.herzen, helferin: !!spiel.helferin }; continue; }
      if (w.abschluss) { if (!adr.has('god')) abschluss(); continue; }
      if (w.geschafft != null) { const neu = w.geschafft + 1; if (neu < STUFEN.length && neu > (best().frei || 0)) { merke({ frei: neu }); einbl = { titel: 'Stage clear!', unter: 'Stage ' + (neu + 1) + ' unlocked', dauer: 2.2 }; einblUhr = 0; } continue; }
      if ('musik' in w) { musik(w.musik || 'score_rare'); continue; }
      if (w.dialog) { zustand = 'dialog'; gesehen.add(w.dialog); bombeGewuenscht = false; dialog.starte(SZENEN[w.dialog], () => { zustand = 'spiel'; weiter(); }); return; }
      if (w.vorspann) { zustand = 'vorspann'; vorspann.starte(() => { zustand = 'spiel'; weiter(); }); return; }
      if (w.wahl) { zustand = 'wahl'; nr = Math.max(0, w.wahl.indexOf(w.alt)); wunsch = w; sperre = .45; bombeGewuenscht = false; klang('reveal', { volume: 1 }); return; }
      if (w.sieg) { abspann(); zustand = 'ende'; ende = 'sieg'; endeUhr = 0; nr = 0; merke({ punkte: Math.max(best().punkte || 0, spiel.punkte), sieg: true }); return; }
    }
    wunsch = w; uhr = 0; return;
  }
}

function steuerung() {
  if (window.__moe && window.__moe.bot) return window.__moe.bot(spiel);      // Testläufe (Bot statt Tasten)
  const x = (ein.an('KeyD') ? 1 : 0) - (ein.an('KeyA') ? 1 : 0), y = (ein.an('KeyS') ? 1 : 0) - (ein.an('KeyW') ? 1 : 0);
  const sx = (ein.an('ArrowRight') ? 1 : 0) - (ein.an('ArrowLeft') ? 1 : 0), sy = (ein.an('ArrowDown') ? 1 : 0) - (ein.an('ArrowUp') ? 1 : 0);
  let schuss = null;
  if (sx || sy) schuss = (Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) + 8) % 8;
  return { x, y, schuss, bombe: false };
}
function spielTakt() {
  const e = steuerung(); e.bombe = e.bombe || bombeGewuenscht; bombeGewuenscht = false;
  const w = wunsch, ruhe = typeof w === 'object' && w.ruhe;
  spiel.musikZeit = musikUhr;
  if (ruhe && w.je) w.je(uhr);
  spiel.schritt(e, !!ruhe); uhr += DT; if (einbl) { einblUhr += DT; if (einblUhr > einbl.dauer) einbl = null; }
  if (spiel.spieler.tot) { if (!ende) { ende = 'tot'; endeUhr = 0; merke({ punkte: Math.max(best().punkte || 0, spiel.punkte) }); musik('defeat'); } endeUhr += DT; if (endeUhr > 1.6) { zustand = 'ende'; nr = 0; } return; }
  if (typeof w === 'number' ? uhr >= w : ruhe ? uhr >= w.ruhe : w.bis()) weiter();
}

// ── Menüs ──
const MENU = {
  titel: () => [['Play', () => { zustand = 'stufen'; nr = Math.min(best().frei || 0, STUFEN.length - 1); }], ['Back to Pixel Parties', verlassen]],
  pause: () => [['Resume', () => { zustand = pauseVon; }], ['Restart stage', () => neuesSpiel(stand.n, stand)], ['Give up', zumTitel]],
  ende: () => (ende === 'sieg' ? [['Play again', zumTitel], ['Back to Pixel Parties', verlassen]] : [['Try this stage again', () => neuesSpiel(stand.n, stand)], ['Back to title', zumTitel]]),
};
function zumTitel() { zustand = 'titel'; nr = 0; spiel = null; musik('theme_cute'); }
let wartet = false;      // alle Bilder und der Himmel der Stufe müssen da sein, bevor sie beginnt
function waehleStufe(i) { if (wartet) return; if (i <= (best().frei || 0)) { klang('ui_click', { volume: 1 }); wartet = true; Promise.all([ladeAlles(), Z.ladeHimmel(STUFEN[i].farbe)]).then(() => { wartet = false; if (zustand === 'stufen') neuesSpiel(i, null, true); }); } else klang('ui_error', { volume: 1 }); }
function menueTakt() {
  if (zustand === 'stufen') {
    const n = Math.min(best().frei || 0, STUFEN.length - 1) + 1;
    if (ein.neu('ArrowLeft', 'KeyA')) { nr = (nr + n - 1) % n; klang('ui_click', { volume: 1 }); }
    if (ein.neu('KeyD', 'ArrowRight')) { nr = (nr + 1) % n; klang('ui_click', { volume: 1 }); }
    if (ein.neu('Escape')) { zustand = 'titel'; nr = 0; } else if (ein.neu('Enter', 'Space')) waehleStufe(nr);
    return;
  }
  if (zustand === 'wahl') {
    if (sperre > 0) return;
    if (ein.neu('KeyA', 'ArrowLeft')) { nr = (nr + wunsch.wahl.length - 1) % wunsch.wahl.length; klang('ui_click', { volume: 1 }); }
    if (ein.neu('KeyD', 'ArrowRight')) { nr = (nr + 1) % wunsch.wahl.length; klang('ui_click', { volume: 1 }); }
    if (ein.neu('Enter', 'Space')) waehle(nr);
    return;
  }
  const m = MENU[zustand](), wasd = zustand !== 'titel'; nr = Math.min(nr, m.length - 1);      // im Titel fliegt WASD Molinda, die Pfeile wählen
  if (ein.neu('Escape')) { klang('ui_click', { volume: 1 }); if (zustand === 'titel') verlassen(); else zumTitel(); return; }      // Titel: zurück zu Pixel Parties; am Ende: zum Titel (Pause fängt bildtakt ab)
  if (ein.neu('ArrowUp') || (wasd && ein.neu('KeyW'))) { nr = (nr + m.length - 1) % m.length; klang('ui_click', { volume: 1 }); }
  if (ein.neu('ArrowDown') || (wasd && ein.neu('KeyS'))) { nr = (nr + 1) % m.length; klang('ui_click', { volume: 1 }); }
  if (m[nr][2]) { if (ein.neu('KeyA', 'ArrowLeft')) m[nr][2](-1); if (ein.neu('KeyD', 'ArrowRight')) m[nr][2](1); }
  if (ein.neu('Enter', 'Space')) druecke(nr);
}
function druecke(i) { const m = MENU[zustand](); if (m[i]) { klang('ui_click', { volume: 1 }); m[i][1](); } }
function waehle(i) { const id = wunsch.wahl[i]; if (id) { klang('ui_click', { volume: 1 }); merke({ upg: { ...sauber(best().upg), [wunsch.stufe]: id } }); zustand = 'spiel'; weiter(id); } }
function mausfeld(e) { const r = leinwand.getBoundingClientRect(), x = (e.clientX - r.left) * B / r.width, y = (e.clientY - r.top) * H / r.height; return knoepfe.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h); }
leinwand.addEventListener('mousemove', (e) => { const i = mausfeld(e); if (i >= 0 && !(zustand === 'stufen' && i > (best().frei || 0))) nr = i; leinwand.style.cursor = i >= 0 ? 'pointer' : 'default'; });
leinwand.addEventListener('click', (e) => { if (zustand === 'dialog' || zustand === 'vorspann') { klickWeiter = true; return; } const i = mausfeld(e); if (i < 0) return; if (zustand === 'wahl') { if (sperre <= 0) waehle(i); } else if (zustand === 'stufen') waehleStufe(i); else if (MENU[zustand]) druecke(i); });
let klickWeiter = false;
ein.beiVerlust = () => { if (zustand === 'spiel') { pauseVon = zustand; zustand = 'pause'; nr = 0; } };

function male() {
  knoepfe = [];
  const s = spiel && zustand !== 'titel' ? spiel : buehne;
  menueOffen(zustand === 'titel' || zustand === 'stufen' || zustand === 'pause');
  if (zustand === 'vorspann') { vorspann.zeichne(g); return; }
  if (zustand === 'stufen') { buehne.spieler.sichtbar = false; Z.szene(g, buehne, zeit); knoepfe = Z.stufenwahl(g, STUFEN, best().frei || 0, nr, sauber(best().upg)); if (wartet) Z.text(g, 'One moment' + '.'.repeat(1 + Math.floor(zeit * 3) % 3), B / 2 - 32, 318, { farbe: '#fbe181' }); return; }
  if (zustand === 'titel') {
    buehne.spieler.sichtbar = false; Z.szene(g, buehne, zeit); Z.molinda(g, buehne); Z.titelbild(g, buehne, zeit);
    MENU.titel().forEach(([t], i) => knoepfe.push(Z.knopf(g, t, B / 2 - 110, 192 + i * 27, 220, i === nr)));
    Z.rahmen(g, 128, 252, B - 256, 44, '#7e41ba');
    [['WASD', 'move', 82, 262], ['Arrow keys', 'shoot in 8 directions', 218, 262], ['Space', 'MOE Bomb', 82, 278], ['P / Esc', 'pause', 218, 278]]
      .forEach(([k, was, x, y]) => { Z.text(g, k, x + 64, y, { farbe: '#fbe181' }); Z.text(g, was, x + 64 + breite(k) + 6, y, { farbe: '#ffffff', kontur: null }); });
    const b = best().punkte; if (b) Z.text(g, 'Best ' + String(b).padStart(7, '0'), B - 10, 11, { an: 'r', farbe: '#fbe181' });
    return;
  }
  const wackelt = s.finale ? Math.round(s.finale.beben) : 0, nw = Math.floor(zeit * 30), [bx, by] = zustand === 'dialog' && (dialog.beben[0] || dialog.beben[1]) ? dialog.beben : wackelt && zustand !== 'pause' ? [(nw * 7 % 3 - 1) * wackelt, (nw * 5 % 3 - 1) * wackelt] : [0, 0];   Z.szene(g, s, zeit); if (bx || by) g.drawImage(leinwand, bx, by);      // Beben: das fertige Bild rutscht über sich selbst, so bleibt am Rand nichts frei
  { const q = s.finale && s.finale.zoom; if (q) { const w = B / q.n, h = H / q.n; g.drawImage(leinwand, Math.round(Math.max(0, Math.min(B - w, q.x - w / 2))), Math.round(Math.max(0, Math.min(H - h, q.y - h / 2))), w, h, 0, 0, B, H); } }
  Z.hud(g, s);
  if (s.spruch && zustand === 'spiel') Z.spruch(g, SPRUECHE[s.spruch.id], FIGUREN, dialog.bilder, s.spruch.alter, umbruch);
  if (einbl) Z.einblendung(g, einbl, einblUhr);
  if (zustand === 'dialog') dialog.zeichne(g, B, H);
  if (zustand === 'wahl') knoepfe = Z.wahltafel(g, UPGRADES, wunsch, nr, umbruch, STUFEN);
  if (zustand === 'pause' || zustand === 'ende') {
    Z.abdunkeln(g);
    const t = zustand === 'pause' ? 'Paused' : ende === 'sieg' ? 'You are the cutest being in the sky!' : 'Out of hearts';
    Z.text(g, t, B / 2, 96, { gross: zustand === 'ende' && ende === 'sieg' ? 2 : 3, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
    if (zustand === 'ende') Z.text(g, 'Score ' + spiel.punkte, B / 2, 136, { an: 'm', farbe: '#fbe181' });
    MENU[zustand]().forEach(([q], i) => knoepfe.push(Z.knopf(g, q, B / 2 - 100, 164 + i * 28, 200, i === nr)));
  }
}

let gemalt = 0, letzte = 0, rest = 0, musikUhr = null;
function bildtakt(jetzt) {
  requestAnimationFrame(bildtakt);
  rest = Math.min(rest + (jetzt - letzte) / 1000, .1); letzte = jetzt;
  if (rest < DT * .5) return;
  if (zustand === 'spiel' && ein.neu('Space', 'KeyQ')) bombeGewuenscht = true;
  sperre = Math.max(0, sperre - rest);
  if (zustand === 'vorspann') vorspann.schritt(rest, ein.neu('Space', 'Enter') || klickWeiter, ein.neu('Escape'));
  else if (zustand === 'dialog') { const v = dialog.zeile; dialog.schritt(rest, ein.neu('Space', 'Enter') || klickWeiter, ein.neu('Escape')); const n = dialog.zeile; if (n && n !== v && n.wut) wutTon(); }
  else if (zustand === 'spiel' && ein.neu('Escape', 'KeyP')) { pauseVon = zustand; zustand = 'pause'; nr = 0; klang('ui_click', { volume: 1 }); }
  else if (zustand === 'pause' && ein.neu('Escape', 'KeyP')) zustand = pauseVon;
  else if (zustand !== 'spiel') menueTakt();
  klickWeiter = false; ein.bildEnde();
  { const t = musikZeit(); musikUhr = t; }
  while (rest >= DT * .5) {
    rest -= DT; zeit += DT;
    weltTakt();
  }
  if (spiel) spieleToene(spiel);
  buehne.ereignisse.length = 0;
  male(); laden.schleier(g, Math.min(.05, (jetzt - gemalt) / 1000)); gemalt = jetzt;
}
/** Ein Takt der Welt, in jedem Zustand außer der Pause: In Gesprächen, bei der Wahl und am Ende ruht nur der Kampf, alles andere lebt weiter. */
function weltTakt() {
    if (zustand === 'spiel') spielTakt();
    else if (zustand === 'dialog' || zustand === 'wahl' || zustand === 'ende') { if (zustand === 'dialog') { const q = dialog.zeile; spiel.rede(q && q.wer, q && q.an); } spiel.schritt({ x: 0, y: 0, schuss: null }, true); }
    else if (zustand === 'titel' || zustand === 'stufen') { const e = zustand === 'titel' ? steuerung() : { x: 0, y: 0 }; buehne.schritt({ x: 0, y: 0, schuss: null }, true); buehne._spieler({ x: e.x, y: e.y, schuss: null }); }
}

const laden = ladebild(document.getElementById('start'), document.getElementById('laden'), leinwand);
// Erst nur der Titel, dann der Rest. Im Hauptspiel läuft diese Seite schon unsichtbar vor, sobald die Arcade-Liste aufgeht (public/app-arcade.jsx);
// `freigabe` wartet, bis sie wirklich gezeigt wird, vorher gibt es weder Musik noch Bewegung.
let alles = null; const st0 = Number(adr.get('stage')), direkt = st0 >= 1 && st0 <= STUFEN.length;
const ladeAlles = () => alles = alles || Promise.all([Z.ladeRest(), dialog.lade(), bank.lade().catch(e => console.warn('Klänge:', e.message))]);
const weckerDa = Promise.all([Z.lade(buehne.inseln.flatMap(i => i.leute.map(l => l.wer))), ladeSchrift()]).then(() => { ladeAlles(); });
weckerDa.then(() => (direkt ? Promise.all([ladeAlles(), Z.ladeHimmel(STUFEN[st0 - 1].farbe)]) : 0)).then(freigabe).then(() => {
  male(); laden.schleier(g, 0); laden.fertig(); leinwand.focus(); musik('theme_cute');
  alles.then(Z.ladeFinale); alles.then(async () => { const n = best().frei || 0; for (const st of [...STUFEN.slice(n), ...STUFEN.slice(0, n)]) await Z.ladeHimmel(st.farbe); });      // die Himmel der Stufen zuletzt, der wahrscheinlichste zuerst
  if (direkt) neuesSpiel(st0 - 1);
  window.__moe = { bank, get spiel() { return spiel; }, get zustand() { return zustand; }, dialog, vorspann, waehle, alles, schnell: (n) => { for (let i = 0; i < n; i++) if (zustand === 'spiel') spielTakt(); }, takt: (n) => { for (let i = 0; i < n; i++) { zeit += DT; weltTakt(); } male(); } };     // Testzugang
  requestAnimationFrame((t) => { letzte = t; bildtakt(t); });
}).catch(e => { laden.fertig(); console.error(e); g.fillStyle = '#12101f'; g.fillRect(0, 0, B, H); document.title = 'MOE Wars: ' + e.message; });
