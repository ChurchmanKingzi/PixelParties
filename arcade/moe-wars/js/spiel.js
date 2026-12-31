// MOE WARS: Spielkern (ohne Zeichnen, ohne Ton; läuft auch in Node, siehe test/arcade.test.js).
// Fester Takt DT = 1/60 s. Maße in Spielfeld-Pixeln (640×360, 1 Pixel = 1 Hero-Pixel). Alles, was klingt oder nur schön aussieht, meldet der Kern
// als Ereignis (`melde`), die Anzeige holt die Liste je Bild ab.
import { TYPEN, neuerGegner, dreh } from './gegner.js';
import { neuerBoss } from './bosse.js';
import { startwerte } from './upgrades.js';

export const B = 640, H = 360, DT = 1 / 60;
export const HERZ_R = [2.5, 3, 4, 5, 6.5, 9];            // Trefferradius je Herzgröße (Spalten 0–5 in herzen.json)
export const MAX_BOMBEN = 9, INSELN = 6;                   // INSELN = Zahl der Inseln je Himmel (THEMEN in tools/kulisse.py)
/** Wo auf jeder Insel ein Superfan steht (Bildmitte der Figur, von der Inselmitte aus); dieselben Plätze hält kulisse.py (STAND) frei. */
export const FAN_PLATZ = [[62, -57], [-8, -27], [-28, -21], [28, -21], [30, 15], [-36, 53]];
const BOMBE_FLUG = 1.15, BOMBE_TEMPO = 85, BOMBE_SCHADEN = 8;      // Bosse: rund 1,5 Sekunden Dauerfeuer der Startfrequenz (wie „drei Schüsse“ bei den früheren 2 Hertz)
const FAN_SCHADEN = 2;
export const GLUT_WARNUNG = .55, FLAMME_AUS = .4;
export const LICHT_AN = 1.5, LICHT_FRIST = 1.1;                  // Scheinwerfer: Zeit bis es ernst wird; so lange darf man im Dunkeln fliegen
export const HERZ_CHANCE = .06, HERZ_CHANCE_BOSS = .025;       // Heil-Herz von besiegten Gegnern; im Bosskampf seltener, sonst ließen sich dort endlos Herzen sammeln
const quad = (x) => x * x;
export const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
/** Richtung 0..7 (0 = rechts, im Uhrzeigersinn, 2 = unten) aus einem Vektor. */
export const richtung = (dx, dy) => (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
export const EINHEIT = Array.from({ length: 8 }, (_, d) => [Math.round(Math.cos(d * Math.PI / 4) * 1e6) / 1e6, Math.round(Math.sin(d * Math.PI / 4) * 1e6) / 1e6]);

/** Eine Figur wendet ihren `blick` Achtel für Achtel zum `ziel`, auf dem kürzeren Weg (tempo = Sekunden je Achtel). */
export function wende(f, tempo = .035) {
  f.dreh -= DT; const d = (f.ziel - f.blick + 8) % 8;
  if (d && f.dreh <= 0) { f.blick = (f.blick + (d <= 4 ? 1 : 7)) % 8; f.dreh = tempo; }
}
/** Neue Blickrichtung zu (dx, dy); knapp an der Grenze zweier Achtel bleibt es beim alten Ziel, damit nichts flattert. */
export function schaue(f, dx, dy) {
  const [ex, ey] = EINHEIT[f.ziel], l = Math.hypot(dx, dy) || 1;
  if ((ex * dx + ey * dy) / l < .866) f.ziel = richtung(dx, dy);
}

/** Kleiner Zufallsgenerator mit Startwert (gleiche Partie bei gleichem Startwert). */
export function wuerfel(saat) { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Spiel {
  constructor({ saat = 1, werte = startwerte(), punkte = 0, helferin = false, unverwundbar = false } = {}) {
    this.zufall = wuerfel(saat); this.werte = werte; this.punkte = punkte; this.unverwundbar = unverwundbar;
    this.zeit = 0; this.scroll = 0; this.fahrt = 1;                       // fahrt: Tempo der Kulisse (Monias Rammflug: sehr hoch)
    this.thema = this.themaAlt = 'titel'; this.misch = 1;                 // Himmel der Stufe; misch 0..1 = Übergang vom alten zum neuen
    this.spots = []; this.dunkel = 0; this.lichtUhr = 0; this.imDunkel = 0;      // Scheinwerfer (Intermezzo)
    this.fanWartet = 0;                                                  // so viele der nächsten Inseln bringen einen Superfan mit
    this.laeufer = [];                                                   // Muster aus dem Off, unabhängig von Gegnern und Bossen
    this.bpm = 120; this.beat = 0; this.achtel = 0; this.phase = 0; this.musikZeit = null;      // Takt der Musik, siehe _takt
    this.spieler = { x: B / 2, y: H - 70, vx: 0, vy: 0, r: 4, herzen: werte.herzen, bomben: werte.bomben, schussPause: 0, schutz: 0, blick: 6, ziel: 6, dreh: 0, tot: false, sichtbar: true };
    this.schuesse = []; this.gegner = []; this.bosse = []; this.feind = []; this.flammen = []; this.beute = []; this.bomben = []; this.effekte = []; this.warnungen = [];
    this.inseln = []; this.inselUhr = 2; this.helferin = null; this.ereignisse = []; this.wellen = null; this.hitze = 0;
    if (helferin) this.holeHelferin();
    for (let i = 0; i < 2; i++) this._insel(60 + i * 170);
  }
  melde(name, daten = {}) { this.ereignisse.push({ name, ...daten }); }      // daten: x (Feld, für die Stereo-Lage), typ
  zwischen(a, b) { return a + (b - a) * this.zufall(); }

  // ── Erzeugen ─────────────────────────────────────────────────────────
  spawn(typ, o = {}) { const g = neuerGegner(this, typ, o); this.gegner.push(g); return g; }
  boss(id, o) { const b = neuerBoss(this, id, o); this.bosse.push(b); return b; }
  /** Gegnerisches Herz. o: gr (Größe 0–5), farbe (Zeile in herzen.json), leben (s), art 'zuender' + strecke. */
  herz(x, y, vx, vy, o = {}) { const h = { x, y, vx, vy, gr: 2, farbe: 'rosa', leben: 12, alter: 0, ...o }; h.r = HERZ_R[h.gr]; this.feind.push(h); return h; }
  strahl(x, y, winkel, tempo, o) { return this.herz(x, y, Math.cos(winkel) * tempo, Math.sin(winkel) * tempo, o); }
  zuSpieler(o) { return Math.atan2(this.spieler.y - o.y, this.spieler.x - o.x); }
  rauch(x, y, vx = 0, vy = -20, dauer = .95, mal = 1, tief = false) { this.effekte.push({ art: 'rauch', x, y, vx, vy, form: Math.floor(this.zufall() * 3), alter: 0, dauer, mal, tief }); }
  buch(x, y) { this.beute.push({ x, y, alter: 0, buch: true }); }
  flamme(x, y, leben = 2.4) { this.flammen.push({ x, y, alter: 0, leben, r: 6 }); }
  bluehen(x, y, farbe) { this.effekte.push({ art: 'herz', x, y, farbe, alter: 0, dauer: .31 }); }
  holeHelferin() { this.helferin = { x: -50, y: H - 40, pause: 1.5, vogel: 5, seite: 1, blick: 6, ziel: 6, dreh: 0 }; }
  _insel(y) {
    const v = this.inselart = ((this.inselart ?? 0) + 1 + Math.floor(this.zufall() * (INSELN - 1))) % INSELN, links = this.inselLinks = this.inselLinks == null ? this.zufall() < .5 : !this.inselLinks;      // Seiten im Wechsel, sonst liegen hohe Inseln übereinander
    this.inseln.push({ v, x: links ? this.zwischen(-10, B * .36) : this.zwischen(B * .64, B + 10), y, tempo: this.zwischen(20, 27) });
    if (this.fanWartet > 0 && y < 0) { this.fanWartet--; const insel = this.inseln[this.inseln.length - 1], platz = FAN_PLATZ[v]; this.spawn('fan', { insel, platz, x: insel.x + platz[0], y: insel.y + platz[1] }); }
  }

  // ── Himmel, Takt der Musik, Scheinwerfer ─────────────────────────────
  wechsle(thema, sofort = false) { if (thema === this.thema) return; this.themaAlt = this.thema; this.thema = thema; this.misch = sofort ? 1 : 0; }
  /** Schläge aus der Musik: musikZeit (Sekunden im Stück) setzt main.js, wenn das Hauptfenster sie kennt; sonst läuft eine eigene Uhr.
   *  `achtel` zählt halbe Schläge (läuft über das Schleifenende hinweg weiter), `phase` 0..1 = Lage im Schlag. */
  _takt() {
    const alt = this.beat; this.beat = this.musikZeit != null ? this.musikZeit * this.bpm / 60 : this.beat + DT * this.bpm / 60;
    if (Math.floor(this.beat * 2) !== Math.floor(alt * 2)) this.achtel++;
    this.phase = this.beat - Math.floor(this.beat);
    if (this.misch < 1) this.misch = Math.min(1, this.misch + DT / 2.4);
  }
  /** Scheinwerfer an: liste = [{ x, y, r, vx, vy }], dauer in Sekunden. Die Bühne ringsum wird dunkel; wer nach LICHT_FRIST noch im Dunkeln fliegt,
   *  verliert ein Herz (und danach immer wieder). Mehrere Lichter gleichzeitig: eines genügt. */
  scheinwerfer(liste, dauer) {
    if (!this.spots.length) { this.lichtUhr = 0; this.imDunkel = 0; }
    for (const l of liste) this.spots.push({ r: 50, vx: 0, vy: 0, ...l, alter: 0, dauer });
    this.melde('licht');
  }
  imLicht(x, y) { return this.spots.some(l => quad(l.x - x) + quad(l.y - y) < quad(l.r)); }
  lichtAus() { for (const l of this.spots) l.dauer = Math.min(l.dauer, l.alter + .01); }
  _licht(ruhe) {
    for (const l of this.spots) {
      l.alter += DT; l.x += l.vx * DT; l.y += l.vy * DT;
      if ((l.x < 60 && l.vx < 0) || (l.x > B - 60 && l.vx > 0)) l.vx *= -1;
      if ((l.y < 84 && l.vy < 0) || (l.y > H - 64 && l.vy > 0)) l.vy *= -1;
    }
    const an = this.spots.length > 0; this.spots = this.spots.filter(l => l.alter < l.dauer);
    if (an && !this.spots.length) this.melde('lichtAus');
    this.dunkel = klemm(this.dunkel + (this.spots.length ? DT / LICHT_AN : -DT / .5), 0, 1);
    if (!this.spots.length || ruhe) { this.imDunkel = 0; return; }
    this.lichtUhr += DT; const p = this.spieler;
    if (p.tot || this.imLicht(p.x, p.y)) { this.imDunkel = 0; return; }
    if (this.lichtUhr < LICHT_AN) return;
    const vorher = this.imDunkel; this.imDunkel += DT;
    if (Math.floor(vorher / .3) !== Math.floor(this.imDunkel / .3)) this.melde('dunkel');
    if (this.imDunkel >= LICHT_FRIST) { this.imDunkel = LICHT_FRIST * .4; this.verletze(); }
  }
  /** Muster aus dem Off starten (Generator wie bei Bossen). */
  laufe(gen) { this.laeufer.push({ lauf: gen, warte: 0 }); }

  // ── Schritt ──────────────────────────────────────────────────────────
  /** ein: { x, y (−1..1), schuss: Richtung 0..7 oder null, bombe }. ruhe = Dialog/Zwischenszene: keine Steuerung, nichts trifft; was in der Luft ist,
   *  fliegt weiter (Geschosse, Beute, fliehende Gegner). */
  schritt(ein, ruhe = false) {
    this.zeit += DT; this.scroll += DT * this.fahrt;
    this.ruhe = ruhe; this._takt(); this._kulisse(); this._effekte(); this._licht(ruhe);
    if (ruhe) { const p = this.spieler; if (!this.titel && !p.taumelt) p.ziel = 6; wende(p); for (const b of this.bosse) { b.t += DT; b.blitz = Math.max(0, b.blitz - DT); if (b.qualmt) this._qualm(b); if (b.stuerzt) continue; b.ziel = 2; wende(b, .06); } if (p.y > 232 && !this.titel) p.y += (232 - p.y) * DT * 3;      // über dem Dialogfenster bleiben
      if (this.helferin) this._helferin(true);
      for (const g of this.gegner) if (!g.weg) { if (g.flieht) TYPEN[g.typ].tick(this, g); else { g.t += DT; if (g.insel) { g.x = g.insel.x + g.platz[0]; g.y = g.insel.y + g.platz[1]; } } }
      this._geschosse(); this._bomben(); this._aufraeumen(); return; }
    this._spieler(ein);
    if (this.wellen) this._wellen();
    for (const g of this.gegner) if (!g.weg) TYPEN[g.typ].tick(this, g);
    for (const b of this.bosse) b.tick(this);
    for (const l of this.laeufer) dreh(l);
    this.laeufer = this.laeufer.filter(l => !l.fertig);
    if (this.helferin) this._helferin(false);
    this._geschosse(); this._bomben(); this._treffer();
    this._aufraeumen();
  }
  _aufraeumen() {
    this.gegner = this.gegner.filter(g => !g.weg && (!g.insel || g.y < H + 60) && (g.insel || (g.x > -90 && g.x < B + 90 && g.y > -110 && g.y < H + 90)));
    this.bosse = this.bosse.filter(b => !b.weg);
  }

  _kulisse() {
    for (const i of this.inseln) i.y += i.tempo * DT * Math.min(this.fahrt, 26);
    this.inseln = this.inseln.filter(i => i.y < H + 190);
    this.inselUhr -= DT * Math.min(this.fahrt, 26);
    if (this.inselUhr <= 0) { this.inselUhr = this.zwischen(5.5, 8.5); this._insel(-190); }
  }
  /** Eine angeschossene Figur: Rauch steigt auf, der Antrieb setzt aus, sie zittert. */
  _qualm(b) {
    const q = b.qualmt; q.rauch -= DT; q.peng -= DT; b.hopp = [Math.round(this.zwischen(-1, 1)), Math.round(Math.sin(b.t * 3) * 2 + this.zwischen(-.6, .6))];
    if (q.rauch <= 0) { q.rauch = .07; this.rauch(b.x + this.zwischen(-16, 16), b.y - 4, this.zwischen(-10, 10), -46); }
    if (q.peng <= 0) { q.peng = this.zwischen(.45, 1.1); b.blitz = .09; this.effekte.push({ art: 'einschlag', x: b.x + this.zwischen(-14, 14), y: b.y, alter: 0, dauer: .35 }); this.melde('stottern', { x: b.x }); }
  }
  _effekte() {
    for (const e of this.effekte) { e.alter += DT; if (e.vx) { e.x += e.vx * DT; e.y += e.vy * DT; } }
    this.effekte = this.effekte.filter(e => e.alter < e.dauer);
    this.hitze = Math.max(0, this.hitze - DT);
  }

  _spieler(ein) {
    const p = this.spieler, w = this.werte;
    if (p.tot) return;
    const l = Math.hypot(ein.x, ein.y) || 1, f = Math.max(1, l);
    p.vx = ein.x / f * w.tempo; p.vy = ein.y / f * w.tempo;
    p.x = klemm(p.x + p.vx * DT, 14, B - 14); p.y = klemm(p.y + p.vy * DT, 30, H - 20);
    p.ziel = ein.schuss ?? (ein.x || ein.y ? richtung(ein.x, ein.y) : p.ziel); wende(p); p.schutz = Math.max(0, p.schutz - DT); p.schussPause -= DT;
    if (ein.schuss != null && p.schussPause <= 0) {
      p.schussPause = 1 / w.frequenz;
      const [dx, dy] = EINHEIT[ein.schuss], n = w.herzenProSchuss;
      for (let i = 0; i < n; i++) {
        const s = (i - (n - 1) / 2) * 13;
        this.schuesse.push({ x: p.x + dx * 12 - dy * s, y: p.y + dy * 12 + dx * s, vx: dx * w.schussTempo, vy: dy * w.schussTempo, gr: w.schussGroesse, r: HERZ_R[w.schussGroesse] + 2, schaden: w.schaden, farbe: 'molinda' });
      }
      this.melde('schuss', { x: p.x });
    }
    if (ein.bombe && p.bomben > 0 && !this.bomben.length) { p.bomben--; this.bomben.push({ x: p.x, y: p.y - 18, alter: 0 }); this.melde('bombeLos'); }
  }

  _helferin(ruhe) {
    const m = this.helferin, p = this.spieler;
    if (m.zurueck) { m.y += m.zurueck * DT; m.zurueck = Math.min(520, m.zurueck + 500 * DT); return; }      // abgehängt (Rammflug)
    const s = p.x > B - 110 ? -1 : p.x < 110 ? 1 : m.seite; m.seite = s;
    const zx = p.x + s * 62, zy = klemm(p.y + 16, 40, H - 26);
    m.x += (zx - m.x) * Math.min(1, DT * 2.6); m.y += (zy - m.y) * Math.min(1, DT * 2.6);
    const ziel = ruhe ? null : this.naechstes(m.x, m.y);
    if (ziel) schaue(m, ziel.x - m.x, ziel.y - m.y); else m.ziel = ruhe ? 6 : p.ziel;
    wende(m, .05);
    if (ruhe) return;
    m.pause -= DT; m.vogel -= DT;
    if (!ziel) return;
    if (m.pause <= 0) {
      m.pause = .6;
      const a = Math.atan2(ziel.y - m.y, ziel.x - m.x);
      this.schuesse.push({ x: m.x, y: m.y - 10, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, gr: 2, r: 6, schaden: 1, farbe: 'weiss' });
      this.melde('schussHelferin');
    }
    if (m.vogel <= 0) {
      m.vogel = 7;
      for (let i = 0; i < 3; i++) {
        const x = m.x + (i - 1) * 34, y = m.y + 14 + Math.abs(i - 1) * 10, z = this.naechstes(x, y) || ziel, a = Math.atan2(z.y - y, z.x - x);
        this.schuesse.push({ x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 11, schaden: 2, vogel: true, farbe: 'weiss', dir: richtung(Math.cos(a), Math.sin(a)), warte: .35 + i * .12 });
      }
      this.melde('vogel');
    }
  }
  naechstes(x, y) {
    let b = null, bd = 1e9;
    for (const g of [...this.gegner, ...this.bosse]) if (!g.weg && !g.unverwundbar && g.x > 0 && g.x < B && g.y > 0 && g.y < H) { const d = quad(g.x - x) + quad(g.y - y); if (d < bd) { bd = d; b = g; } }
    return b;
  }

  // Wellen: siehe level.js. Jede Zeile { t, tu(spiel) } feuert einmal.
  starteWellen(liste) { this.wellen = { liste: [...liste].sort((a, b) => a.t - b.t), uhr: 0, nr: 0 }; }
  get wellenFertig() { return !this.wellen || this.wellen.nr >= this.wellen.liste.length; }
  _wellen() { const w = this.wellen; w.uhr += DT; while (w.nr < w.liste.length && w.liste[w.nr].t <= w.uhr) w.liste[w.nr++].tu(this); }

  _geschosse() {
    const draussen = (s, r = 24) => s.x < -r || s.x > B + r || s.y < -r || s.y > H + r;
    for (const s of this.schuesse) { if (s.warte > 0) { s.warte -= DT; continue; } s.x += s.vx * DT; s.y += s.vy * DT; if (draussen(s)) s.weg = true; }
    for (const h of this.feind) {
      h.alter += DT;
      if (h.art === 'zuender') {
        if (h.strecke > 0) { h.strecke -= Math.hypot(h.vx, h.vy) * DT; if (h.strecke <= 0) { h.vx = h.vy = 0; h.glut = GLUT_WARNUNG; this.melde('zuender'); } }
        else { h.glut -= DT; if (h.glut <= 0) { h.weg = true; this.explosion(h.x, h.y); } }
      }
      if (h.brems) { const v = Math.hypot(h.vx, h.vy), z = Math.max(h.brems.auf, v - h.brems.je * DT) / (v || 1); h.vx *= z; h.vy *= z; }
      // Tanzschritte: huepf = Bewegung ruckt im Schlag (im Mittel gleich schnell), quer = Schlängeln [nx, ny, Weite, Tempo, Phase], schwer = Fallkraft
      const f = h.huepf ? 3.6 * Math.max(0, 1 - 1.8 * this.phase) : 1;
      if (h.schwer) h.vy += h.schwer * DT;
      h.x += h.vx * f * DT; h.y += h.vy * f * DT;
      if (h.quer) { const [nx, ny, weit, tempo, ph] = h.quer, q = weit * tempo * Math.cos(tempo * h.alter + ph) * DT; h.x += nx * q; h.y += ny * q; }
      if (h.alter > h.leben) { h.weg = true; if (h.verblueht) this.bluehen(h.x, h.y, h.farbe); }
      if (draussen(h, h.weitWeg || 60)) h.weg = true;
    }
    for (const f of this.flammen) { f.alter += DT; if (f.alter > f.leben) f.weg = true; }
    for (const b of this.beute) {
      b.alter += DT; b.y += 34 * DT; b.x += Math.sin(b.alter * 2) * 14 * DT;
      const d = Math.hypot(this.spieler.x - b.x, this.spieler.y - b.y);
      if (d < this.werte.magnet && d > 1) { b.x += (this.spieler.x - b.x) / d * 130 * DT; b.y += (this.spieler.y - b.y) / d * 130 * DT; }
      if (b.y > H + 20) b.weg = true;
      else if (d < 22 && !this.spieler.tot) {
        b.weg = true;
        if (b.buch) { this.punkte += 300; this.melde('buch', { x: b.x }); }
        else if (b.herz) { this.spieler.herzen++; this.bluehen(b.x, b.y, 'molinda'); this.melde('heilen', { x: b.x }); }      // beliebig viele Herzen, es gibt keine Obergrenze
        else { if (this.spieler.bomben < MAX_BOMBEN) this.spieler.bomben++; else this.punkte += 500; this.melde('beute', { x: b.x }); }
      }
    }
    for (const w of this.warnungen) { w.rest -= DT; if (w.rest <= 0) { w.weg = true; if (w.dann) w.dann(this); } }
    const da = (x) => !x.weg;
    this.schuesse = this.schuesse.filter(da); this.feind = this.feind.filter(da); this.flammen = this.flammen.filter(da); this.beute = this.beute.filter(da); this.warnungen = this.warnungen.filter(da);
  }
  explosion(x, y) {
    this.effekte.push({ art: 'explosion', x, y, alter: 0, dauer: .5 }); this.melde('explosion', { x });
    if (Math.hypot(this.spieler.x - x, this.spieler.y - y) < 30) this.verletze();
  }

  _bomben() {
    for (const b of this.bomben) {
      b.alter += DT; b.y -= BOMBE_TEMPO * DT;
      if (b.alter < BOMBE_FLUG && b.y > 40) continue;
      b.weg = true; this.effekte.push({ art: 'moe', x: b.x, y: b.y, alter: 0, dauer: 1.25 }); this.melde('moe'); this.hitze = .5;
      for (const h of this.feind) this.bluehen(h.x, h.y, h.farbe);
      this.feind = [];
      for (const f of this.flammen) f.alter = Math.max(f.alter, f.leben - FLAMME_AUS);
      for (const g of this.gegner) if (g.x > -20 && g.x < B + 20 && g.y > -20 && g.y < H + 20) this.besiege(g);
      for (const o of this.bosse) o.treffer(this, BOMBE_SCHADEN * this.werte.schaden);
    }
    this.bomben = this.bomben.filter(b => !b.weg);
  }

  besiege(g) {
    if (g.weg) return;
    g.weg = true; this.punkte += TYPEN[g.typ].punkte; this.effekte.push({ art: 'puff', x: g.x, y: g.y, alter: 0, dauer: .45 }); this.bluehen(g.x, g.y, TYPEN[g.typ].farbe || 'rosa'); this.melde('besiegt', { typ: g.typ, x: g.x });
    if (TYPEN[g.typ].tod) TYPEN[g.typ].tod(this, g);
    if (this.zufall() < (this.bosse.length ? HERZ_CHANCE_BOSS : HERZ_CHANCE)) { this.beute.push({ x: klemm(g.x, 20, B - 20), y: klemm(g.y, 20, H - 60), alter: 0, herz: true }); this.melde('beuteFaellt', { x: g.x }); }
  }
  verletze() {
    const p = this.spieler;
    if (p.tot || p.schutz > 0 || this.ruhe) return;
    p.schutz = this.werte.schutzzeit;
    this.effekte.push({ art: 'herz', x: p.x, y: p.y, farbe: 'molinda', alter: 0, dauer: .31 });
    if (!this.unverwundbar) p.herzen--;
    this.getroffen = (this.getroffen || 0) + 1;
    this.melde('verletzt');
    if (p.herzen <= 0) { p.tot = true; this.melde('tot'); this.effekte.push({ art: 'puff', x: p.x, y: p.y, alter: 0, dauer: .45 }); }
  }

  _treffer() {
    const p = this.spieler;
    for (const s of this.schuesse) {
      if (s.weg || s.warte > 0) continue;
      for (const g of this.gegner) {
        if (g.weg || quad(g.x - s.x) + quad(g.y - s.y) > quad(g.r + s.r)) continue;
        s.weg = true; g.lp -= s.schaden; g.blitz = .1;
        this.bluehen(s.x, s.y, s.farbe);
        if (g.lp <= 0) this.besiege(g); else this.melde('treffer', { x: g.x });
        break;
      }
      if (s.weg) continue;
      for (const o of this.bosse) if (!o.unverwundbar && o.beruehrt(s.x, s.y, s.r)) { s.weg = true; this.bluehen(s.x, s.y, s.farbe); o.treffer(this, s.schaden); break; }
    }
    this.schuesse = this.schuesse.filter(s => !s.weg);
    for (const h of this.feind) {                      // Herzen eines geplatzten Superfans treffen jeden
      if (!h.neutral || h.weg) continue;
      const g = this.gegner.find(q => !q.weg && !q.flieht && quad(q.x - h.x) + quad(q.y - h.y) < quad(q.r + h.r)), o = !g && this.bosse.find(q => !q.unverwundbar && q.beruehrt(h.x, h.y, h.r));
      if (g) { g.lp -= FAN_SCHADEN; g.blitz = .1; if (g.lp <= 0) this.besiege(g); else this.melde('treffer', { x: g.x }); } else if (o) o.treffer(this, FAN_SCHADEN); else continue;
      h.weg = true; this.bluehen(h.x, h.y, h.farbe);
    }
    if (p.tot || p.schutz > 0) return;
    for (const h of this.feind) if (!h.harmlos && quad(h.x - p.x) + quad(h.y - p.y) < quad(h.r + p.r)) { h.weg = true; this.bluehen(h.x, h.y, h.farbe); this.verletze(); return; }
    for (const g of this.gegner) if (!g.weg && !g.harmlos && quad(g.x - p.x) + quad(g.y - p.y) < quad(g.r + p.r - 2)) { this.verletze(); g.lp--; if (g.lp <= 0) this.besiege(g); return; }
    for (const o of this.bosse) if (!o.harmlos && o.beruehrt(p.x, p.y, p.r - 3)) { this.verletze(); return; }
    for (const f of this.flammen) if (!f.harmlos && f.alter < f.leben - FLAMME_AUS && f.alter > .08 && quad(f.x - p.x) + quad(f.y - p.y) < quad(f.r + p.r - 1)) { this.verletze(); return; }
  }

  /** Kampfpause (vor und nach Bossen): Gegner fliehen, Geschosse und Flammen bleiben in der Luft, treffen aber nicht mehr. */
  raeume() {
    this.warnungen = []; this.laeufer = []; this.lichtAus();
    this.bosse = this.bosse.filter(b => !b.stoer);
    for (const h of this.feind) h.harmlos = true;
    for (const f of this.flammen) f.harmlos = true;
    for (const g of this.gegner) g.flieht = true;
  }
  /** Kampfbeginn: Was harmlos noch herumfliegt, verblüht, damit es niemand mit echten Geschossen verwechselt. */
  kampfbeginn() {
    for (const h of this.feind) if (h.harmlos) { h.weg = true; this.bluehen(h.x, h.y, h.farbe); }
    this.feind = this.feind.filter(h => !h.weg);
    for (const f of this.flammen) if (f.harmlos) f.alter = Math.max(f.alter, f.leben - FLAMME_AUS);
  }
}
