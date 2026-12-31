// MOE WARS: Takt, Zustände (Titel, Spiel, Dialog, Wahl, Pause, Ende), Steuerung und Ton.
// Aufbau: spiel.js Kern · gegner.js / bosse.js Verhalten · level.js Stufen · upgrades.js Verbesserungen · story.js Dialoge · ablauf.js roter Faden ·
// zeichnen.js Anzeige. Testhilfe in der Adresse: ?stage=1…5 (startet dort, mit passenden Verbesserungen), &god (unverwundbar).
import { Eingabe } from '../../shared/eingabe.js';
import { ladeSchrift, umbruch, breite } from '../../shared/schrift.js';
import { Dialog } from '../../shared/dialog.js';
import { klang, musik, verlassen, menueOffen } from '../../shared/bruecke.js';
import { Spiel, B, H, DT } from './spiel.js';
import { ablauf } from './ablauf.js';
import { STUFEN } from './level.js';
import { UPGRADES, ziehe, startwerte } from './upgrades.js';
import { FIGUREN, SZENEN } from './story.js';
import * as Z from './zeichnen.js';

const leinwand = document.getElementById('feld'), g = leinwand.getContext('2d', { alpha: false });
const ein = new Eingabe(window), dialog = new Dialog(FIGUREN), adr = new URLSearchParams(location.search);
const BEST = 'pp_arcade_moe_wars';
const best = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch (e) { return {}; } };
const merke = (o) => { try { localStorage.setItem(BEST, JSON.stringify({ ...best(), ...o })); } catch (e) { /* ohne Speicher */ } };

// ── Ganzzahlige Vergrößerung in Gerätepixeln ──
function masse() {
  const d = window.devicePixelRatio || 1, z = Math.max(1, Math.floor(Math.min(innerWidth * d / B, innerHeight * d / H)));
  const f = Math.min(z / d, innerWidth / B, innerHeight / H);
  leinwand.style.width = B * f + 'px'; leinwand.style.height = H * f + 'px';
}
addEventListener('resize', masse); masse();

// ── Ton: Ereignis des Kerns → Klang aus public/sounds ──
const TON = {
  schuss: ['projectile', .085, 1.8], schussHelferin: ['projectile', .07, 2.1], schussGegner: ['projectile', .09, 1.15, 90], schussHase: ['projectile', .06, 2.5, 90], muster: ['spell_cast', .22, 1.3, 120],
  vogel: ['booster_card_whoosh', .22, 1.5, 90], schwarm: ['elem_wind', .3, 1.3], katzen: ['summon', .28, 1.5], phoenix: ['elem_fire', .25, 1.3], phoenixRuf: ['phoenix_cry', .25, 1.2], zuender: ['doom_tick', .25, 1.8, 60], explosion: ['explosion_big', .2, 1.5, 60],
  treffer: ['ping', .16, 1.4], trefferBoss: ['ping', .16, 1.1, 60], besiegt: ['pull_sparkle', .22, 1.5, 60], einschlag: ['heavy_impact', .22, 1.6, 80], bluete: ['pull_note', .2, 1.3, 60],
  verletzt: ['damage', .5, 1.1], tot: ['hero_death', .5, 1], beute: ['gold_gain', .4, 1.2], bombeLos: ['booster_buildup', .3, 1.6], moe: ['explosion_big', .5, .8], upgrade: ['buff', .4, 1],
  anlauf: ['war_horn', .16, 1.7], ramme: ['attack_ram', .35, 1.1], aufprall: ['heavy_impact', .4, 1], sturz: ['booster_card_whoosh', .5, .6], aufprallFern: ['heavy_impact', .25, .6], bossBesiegt: ['creature_destroyed', .5, .9],
};
function spieleToene(s) { for (const e of s.ereignisse) { const t = TON[e.name]; if (t) klang(t[0], { volume: t[1], rate: t[2], dedupe: t[3] || 30 }); } s.ereignisse.length = 0; }

// ── Zustände ──
let bombeGewuenscht = false, sperre = 0;      // sperre: Sekunden, in denen ein frisch geöffnetes Fenster noch keine Eingabe nimmt
let zustand = 'titel', spiel = null, faden = null, wunsch = null, uhr = 0, einbl = null, einblUhr = 0, stand = null, nr = 0, zeit = 0, knoepfe = [], start = 0, pauseVon = null, ende = null, endeUhr = 0;
const buehne = new Spiel({ saat: 9 });     // Kulisse des Titelbilds

function neuesSpiel(ab, st, vorwahl) {
  const w = st ? { ...st.werte } : startwerte();
  spiel = new Spiel({ saat: (Date.now() & 0xffffff) || 1, werte: w, punkte: st ? st.punkte : 0, helferin: st ? st.helferin : ab >= 2, unverwundbar: adr.has('god') });
  if (st) spiel.spieler.bomben = Math.max(3, st.bomben);
  else if (!vorwahl) for (let i = 0; i < ab; i++) { const [id] = ziehe(spiel, 1); if (id) UPGRADES[id].tu(spiel.werte, spiel.spieler); }
  faden = ablauf(spiel, ab, !!vorwahl); einbl = null; ende = null; zustand = 'spiel'; weiter();
}
/** Nächsten Wunsch des Fadens holen; Sofort-Wünsche (Musik, Einblendung, Speicherpunkt) gleich abarbeiten. */
function weiter(antwort) {
  for (;;) {
    const r = faden.next(antwort); antwort = undefined;
    if (r.done) return;
    const w = r.value;
    if (typeof w === 'object') {
      if (w.titel) { einbl = { titel: w.titel, unter: w.unter, dauer: w.boss ? 1.8 : 2.6 }; einblUhr = 0; continue; }
      if (w.stand != null) { const p = spiel.spieler; stand = { n: w.stand, werte: { ...spiel.werte }, punkte: spiel.punkte, bomben: p.bomben, helferin: !!spiel.helferin }; continue; }
      if (w.geschafft != null) { const neu = w.geschafft + 1; if (neu < STUFEN.length && neu > (best().frei || 0)) { merke({ frei: neu }); einbl = { titel: 'Stage clear!', unter: 'Stage ' + (neu + 1) + ' unlocked', dauer: 2.2 }; einblUhr = 0; } continue; }
      if ('musik' in w) { musik(w.musik || 'score_rare'); continue; }
      if (w.dialog) { zustand = 'dialog'; bombeGewuenscht = false; dialog.starte(SZENEN[w.dialog], () => { zustand = 'spiel'; weiter(); }); return; }
      if (w.wahl) { zustand = 'wahl'; nr = 0; wunsch = w; sperre = .45; bombeGewuenscht = false; klang('reveal', { volume: .4 }); return; }
      if (w.sieg) { zustand = 'ende'; ende = 'sieg'; endeUhr = 0; nr = 0; merke({ punkte: Math.max(best().punkte || 0, spiel.punkte), sieg: true }); return; }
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
function waehleStufe(i) { if (i <= (best().frei || 0)) { klang('ui_click', { volume: .4 }); neuesSpiel(i, null, true); } else klang('ui_error', { volume: .3 }); }
function menueTakt() {
  if (zustand === 'stufen') {
    const n = Math.min(best().frei || 0, STUFEN.length - 1) + 1;
    if (ein.neu('KeyA', 'ArrowLeft')) { nr = (nr + n - 1) % n; klang('ui_click', { volume: .3 }); }
    if (ein.neu('KeyD', 'ArrowRight')) { nr = (nr + 1) % n; klang('ui_click', { volume: .3 }); }
    if (ein.neu('Escape')) { zustand = 'titel'; nr = 0; } else if (ein.neu('Enter', 'Space')) waehleStufe(nr);
    return;
  }
  if (zustand === 'wahl') {
    if (sperre > 0) return;
    if (ein.neu('KeyA', 'ArrowLeft')) { nr = (nr + wunsch.wahl.length - 1) % wunsch.wahl.length; klang('ui_click', { volume: .3 }); }
    if (ein.neu('KeyD', 'ArrowRight')) { nr = (nr + 1) % wunsch.wahl.length; klang('ui_click', { volume: .3 }); }
    if (ein.neu('Enter', 'Space')) waehle(nr);
    return;
  }
  const m = MENU[zustand](); nr = Math.min(nr, m.length - 1);
  if (ein.neu('KeyW', 'ArrowUp')) { nr = (nr + m.length - 1) % m.length; klang('ui_click', { volume: .3 }); }
  if (ein.neu('KeyS', 'ArrowDown')) { nr = (nr + 1) % m.length; klang('ui_click', { volume: .3 }); }
  if (m[nr][2]) { if (ein.neu('KeyA', 'ArrowLeft')) m[nr][2](-1); if (ein.neu('KeyD', 'ArrowRight')) m[nr][2](1); }
  if (ein.neu('Enter', 'Space')) druecke(nr);
}
function druecke(i) { const m = MENU[zustand](); if (m[i]) { klang('ui_click', { volume: .4 }); m[i][1](); } }
function waehle(i) { const id = wunsch.wahl[i]; if (id) { klang('ui_click', { volume: .4 }); zustand = 'spiel'; weiter(id); } }
function mausfeld(e) { const r = leinwand.getBoundingClientRect(), x = (e.clientX - r.left) * B / r.width, y = (e.clientY - r.top) * H / r.height; return knoepfe.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h); }
leinwand.addEventListener('mousemove', (e) => { const i = mausfeld(e); if (i >= 0 && !(zustand === 'stufen' && i > (best().frei || 0))) nr = i; leinwand.style.cursor = i >= 0 ? 'pointer' : 'default'; });
leinwand.addEventListener('click', (e) => { if (zustand === 'dialog') { klickWeiter = true; return; } const i = mausfeld(e); if (i < 0) return; if (zustand === 'wahl') { if (sperre <= 0) waehle(i); } else if (zustand === 'stufen') waehleStufe(i); else if (MENU[zustand]) druecke(i); });
let klickWeiter = false;
ein.beiVerlust = () => { if (zustand === 'spiel') { pauseVon = zustand; zustand = 'pause'; nr = 0; } };

function male() {
  knoepfe = [];
  const s = spiel && zustand !== 'titel' ? spiel : buehne;
  menueOffen(zustand === 'titel' || zustand === 'stufen' || zustand === 'pause');
  if (zustand === 'stufen') { buehne.spieler.sichtbar = false; Z.szene(g, buehne, zeit); knoepfe = Z.stufenwahl(g, STUFEN, dialog.bilder, best().frei || 0, nr); return; }
  if (zustand === 'titel') {
    buehne.spieler.sichtbar = false; Z.szene(g, buehne, zeit); Z.titelbild(g, buehne, zeit);
    MENU.titel().forEach(([t], i) => knoepfe.push(Z.knopf(g, t, B / 2 - 110, 192 + i * 27, 220, i === nr)));
    Z.rahmen(g, 128, 252, B - 256, 44, '#7e41ba');
    [['WASD', 'move', 82, 262], ['Arrow keys', 'shoot in 8 directions', 218, 262], ['Space', 'MOE Bomb', 82, 278], ['P / Esc', 'pause', 218, 278]]
      .forEach(([k, was, x, y]) => { Z.text(g, k, x + 64, y, { farbe: '#fbe181' }); Z.text(g, was, x + 64 + breite(k) + 6, y, { farbe: '#ffffff', kontur: null }); });
    const b = best().punkte; if (b) Z.text(g, 'Best ' + String(b).padStart(7, '0'), B - 10, 11, { an: 'r', farbe: '#fbe181' });
    return;
  }
  Z.szene(g, s, zeit); Z.hud(g, s);
  if (einbl) Z.einblendung(g, einbl, einblUhr);
  if (zustand === 'dialog') dialog.zeichne(g, B, H);
  if (zustand === 'wahl') knoepfe = Z.wahltafel(g, UPGRADES, wunsch.wahl, nr, umbruch, wunsch.von);
  if (zustand === 'pause' || zustand === 'ende') {
    Z.abdunkeln(g);
    const t = zustand === 'pause' ? 'Paused' : ende === 'sieg' ? 'You are the cutest being in the sky!' : 'Out of hearts';
    Z.text(g, t, B / 2, 96, { gross: zustand === 'ende' && ende === 'sieg' ? 2 : 3, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
    if (zustand === 'ende') Z.text(g, 'Score ' + spiel.punkte, B / 2, 136, { an: 'm', farbe: '#fbe181' });
    MENU[zustand]().forEach(([q], i) => knoepfe.push(Z.knopf(g, q, B / 2 - 100, 164 + i * 28, 200, i === nr)));
  }
}

let letzte = 0, rest = 0;
function bildtakt(jetzt) {
  requestAnimationFrame(bildtakt);
  rest = Math.min(rest + (jetzt - letzte) / 1000, .1); letzte = jetzt;
  if (rest < DT * .5) return;
  if (zustand === 'spiel' && ein.neu('Space', 'KeyQ')) bombeGewuenscht = true;
  sperre = Math.max(0, sperre - rest);
  if (zustand === 'dialog') dialog.schritt(rest, ein.neu('Space', 'Enter') || klickWeiter, ein.neu('Escape'));
  else if (zustand === 'spiel' && ein.neu('Escape', 'KeyP')) { pauseVon = zustand; zustand = 'pause'; nr = 0; klang('ui_click', { volume: .3 }); }
  else if (zustand === 'pause' && ein.neu('Escape', 'KeyP')) zustand = pauseVon;
  else if (zustand !== 'spiel') menueTakt();
  klickWeiter = false; ein.bildEnde();
  while (rest >= DT * .5) {
    rest -= DT; zeit += DT;
    if (zustand === 'spiel') spielTakt();
    else if (zustand === 'dialog' || (zustand === 'ende' && ende === 'sieg')) { for (const b of spiel.bosse) { b.t += DT; b.blitz = 0; } spiel.schritt({ x: 0, y: 0, schuss: null }, true); }
    else if (zustand === 'titel' || zustand === 'stufen') buehne.schritt({ x: 0, y: 0, schuss: null }, true);
  }
  if (spiel) spieleToene(spiel);
  buehne.ereignisse.length = 0;
  male();
}

Promise.all([Z.lade(), ladeSchrift(), dialog.lade()]).then(() => {
  leinwand.focus(); musik('theme_cute');
  const st = Number(adr.get('stage')); if (st >= 1 && st <= STUFEN.length) neuesSpiel(st - 1);
  window.__moe = { get spiel() { return spiel; }, get zustand() { return zustand; }, dialog, waehle, schnell: (n) => { for (let i = 0; i < n; i++) if (zustand === 'spiel') spielTakt(); }, takt: (n) => { for (let i = 0; i < n; i++) { if (zustand === 'spiel') spielTakt(); } male(); } };     // Testzugang
  requestAnimationFrame((t) => { letzte = t; bildtakt(t); });
}).catch(e => { console.error(e); g.fillStyle = '#12101f'; g.fillRect(0, 0, B, H); document.title = 'MOE Wars: ' + e.message; });
