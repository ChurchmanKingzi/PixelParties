// MOE WARS: Spielkern (ohne Zeichnen, ohne Ton; läuft auch in Node, siehe test/arcade.test.js).
// Fester Takt DT = 1/60 s. Maße in Spielfeld-Pixeln (640×360, 1 Pixel = 1 Hero-Pixel). Alles, was klingt oder nur schön aussieht, meldet der Kern
// als Ereignis (`melde`), die Anzeige holt die Liste je Bild ab.
import { TYPEN, neuerGegner, dreh } from './gegner.js';
import { neuerBoss } from './bosse.js';
import { werteAus } from './upgrades.js';

export const B = 640, H = 360, DT = 1 / 60;
export const HERZ_R = [2.5, 3, 4, 5, 6.5, 9];            // Trefferradius je Herzgröße (Spalten 0–5 in herzen.json)
export const MAX_BOMBEN = 9, INSELN = 6;                   // INSELN = Zahl der Inseln je Himmel (THEMEN in tools/kulisse.py)
/** Wo auf jeder Insel ein Superfan steht (Bildmitte der Figur, von der Inselmitte aus); dieselben Plätze hält kulisse.py (STAND) frei. */
/** Zuschauer auf den Inseln: Sie tun nichts und schaden nicht, lassen sich aber abschießen (Punkte, gute Chance auf Herz oder MOE Bomb). Fußpunkte je Inselform,
    von der Inselmitte aus; dieselben wie LEUTE in tools/kulisse.py, das beim Bauen prüft, dass dort Boden ist. */
export const LEUTE = ['black-marketeer', 'the-oracle-of-heaven', 'the-creepy-clown-of-heaven', 'sky-shaman', 'sky-archeologist'];
export const LEUTE_PLATZ = { platz: [[-84, -46], [-20, 6]], relikt: [[-84, -46], [-20, 6]], wiese: [[-48, -12], [34, -30]], wald: [[-66, -40], [66, -48]], klein: [[16, -62]], klein_sp: [[-28, -56]], rund: [[-36, 28], [-2, 27]], haus: [[-14, 36], [80, 10]], tarleinn: [[30, 0], [96, 24]] };
/** Inselformen der Himmel in der Reihenfolge ihrer Nummern (`formen` in sprites/himmel/<thema>.json); nur der Titel hat andere. */
export const FORMEN = { titel: ['tarleinn', 'haus', 'relikt', 'klein', 'rund', 'wald'], stufe: ['platz', 'wiese', 'klein', 'klein_sp', 'rund', 'haus'] };
export const TITEL_SAAT = 9;        // Inseln des Titelbilds; danach titel-start.png neu backen (tools/titelstart.cjs)
export const KREUZ_TAKT = .13;      // Sekunden zwischen den Kreuzen der Bombensperre
const LEUTE_LP = 2, LEUTE_PUNKTE = 300, LEUTE_HERZ = .2, LEUTE_BOMBE = .14;
export const FAN_PLATZ = [[62, -57], [-8, -27], [-28, -31], [28, -31], [30, 13], [-36, 49]];
const BOMBE_FLUG = 1.15, BOMBE_TEMPO = 85, BOMBE_SCHADEN = 8;      // Bosse: rund 1,5 Sekunden Dauerfeuer der Startfrequenz (wie „drei Schüsse“ bei den früheren 2 Hertz)
const FAN_SCHADEN = 2;
export const GLUT_WARNUNG = .55, FLAMME_AUS = .4;
export const LICHT_AN = 1.5, LICHT_FRIST = 1.1;                  // Scheinwerfer: Zeit bis es ernst wird; so lange darf man im Dunkeln fliegen
export const HERZ_CHANCE = .03, HERZ_CHANCE_BOSS = .012;       // Heil-Herz von besiegten Gegnern; im Bosskampf seltener, sonst ließen sich dort endlos Herzen sammeln
const quad = (x) => x * x;
export const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
/** Richtung 0..7 (0 = rechts, im Uhrzeigersinn, 2 = unten) aus einem Vektor. */
export const richtung = (dx, dy) => (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
export const EINHEIT = Array.from({ length: 8 }, (_, d) => [Math.round(Math.cos(d * Math.PI / 4) * 1e6) / 1e6, Math.round(Math.sin(d * Math.PI / 4) * 1e6) / 1e6]);

/** Eine Figur wendet ihren `blick` Achtel für Achtel zum `ziel`, auf dem kürzeren Weg (tempo = Sekunden je Achtel). */
const ALIAS = { oma: 'mary', vogel: 'monami' };      // dieselbe Figur mit anderem Porträt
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
  constructor({ saat = 1, upg = {}, punkte = 0, helferin = false, unverwundbar = false } = {}) {
    const werte = werteAus(upg); this.zufall = wuerfel(saat); this.schmuck = wuerfel(saat + 77); this.upg = { ...upg }; this.werte = werte; this.punkte = punkte; this.unverwundbar = unverwundbar;      // schmuck: eigener Zufall für alles, was nur schön aussieht
    this.zeit = 0; this.scroll = 0; this.fahrt = 1;                       // fahrt: Tempo der Kulisse (Monias Rammflug: sehr hoch)
    this.thema = this.themaAlt = 'titel'; this.misch = 1;                 // Himmel der Stufe; misch 0..1 = Übergang vom alten zum neuen
    this.friede = false;                                                 // kein Kampf (Stufenanfang, Szenen): MOE Bombs lassen sich nicht werfen
    this.sperre = null;                                                  // MOE Bombs gesperrt (Minis Kampf): { alter, blink }
    this.spots = []; this.dunkel = 0; this.lichtUhr = 0; this.imDunkel = 0;      // Scheinwerfer (Intermezzo)
    this.finale = null;                                                  // Bühne der Schlussszene (finale.js)
    this.restLp = {};                                                    // Stufe 7: was Mini und Magenta nach ihren Störflügen noch an Leben haben
    this.haerte = 0;                                                     // Schießfreude der Fans auf den Etappen (level.js); im Bosskampf 0
    this.fanWartet = 0;                                                  // so viele der nächsten Inseln bringen einen Superfan mit
    this.laeufer = [];                                                   // Muster aus dem Off, unabhängig von Gegnern und Bossen
    this.bpm = 120; this.beat = 0; this.achtel = 0; this.phase = 0; this.musikZeit = null;      // Takt der Musik, siehe _takt
    this.spieler = { x: B / 2, y: H - 70, vx: 0, vy: 0, r: werte.trefferR, herzen: werte.herzen, bomben: werte.bomben, schussPause: 0, schutz: 0, blick: 6, ziel: 6, dreh: 0, tot: false, sichtbar: true };
    this.schuesse = []; this.gegner = []; this.bosse = []; this.feind = []; this.flammen = []; this.beute = []; this.bomben = []; this.effekte = []; this.warnungen = [];
    this.inseln = []; this.inselUhr = 2; this.helferin = null; this.ereignisse = []; this.wellen = null; this.hitze = 0;
    this.salve = 0; this.vogelUhr = 2; this.rampeUhr = 0; this.zugabe = werte.zugabe; this.taenzer = []; this.splitter = []; this._reigen();
    this.streifUhr = 0;
    if (helferin) { this.holeHelferin(); this.helferin.x = this.spieler.x + 62; this.helferin.y = this.spieler.y + 16; }      // zu Beginn ist Monami schon an Molindas Seite
    for (let i = 0; i < 2; i++) this._insel(60 + i * 170);
  }
  /** Verbesserung der Stufe n: ersetzt die bisherige dieser Stufe; was sie an Herzen und Bomben mehr bringt, gibt es sofort. */
  nimm(n, id) {
    const alt = this.werte, p = this.spieler; this.upg = { ...this.upg, [n]: id }; const w = this.werte = werteAus(this.upg);
    p.herzen += Math.max(0, w.herzen - alt.herzen); p.bomben = Math.min(MAX_BOMBEN, p.bomben + Math.max(0, w.bomben - alt.bomben)); p.r = w.trefferR; this.zugabe = w.zugabe; this._reigen();
  }
  _reigen() { this.taenzer = Array.from({ length: this.werte.taenzer }, (_, i) => this.taenzer[i] || { fehlt: 0, x: this.spieler.x, y: this.spieler.y }); }
  melde(name, daten = {}) { this.ereignisse.push({ name, ...daten }); }      // daten: x (Feld, für die Stereo-Lage), typ
  zwischen(a, b) { return a + (b - a) * this.zufall(); }

  // ── Erzeugen ─────────────────────────────────────────────────────────
  spawn(typ, o = {}) { const g = neuerGegner(this, typ, o); this.gegner.push(g); return g; }
  boss(id, o) { const b = neuerBoss(this, id, o); this.bosse.push(b); return b; }
  /** Gegnerisches Herz. o: gr (Größe 0–5), farbe (Zeile in herzen.json), leben (s), art 'zuender' + strecke. */
  herz(x, y, vx, vy, o = {}) { const h = { x, y, vx, vy, gr: 2, farbe: 'rosa', leben: 12, alter: 0, ...o }; h.r = HERZ_R[h.gr]; this.feind.push(h); return h; }
  strahl(x, y, winkel, tempo, o) { return this.herz(x, y, Math.cos(winkel) * tempo, Math.sin(winkel) * tempo, o); }
  zuSpieler(o) { return Math.atan2(this.spieler.y - o.y, this.spieler.x - o.x); }
  /** Wer gerade spricht (main.js, je Zeile): Alle wenden sich dem Sprecher zu, der Sprecher dem, der vor ihm dran war, sonst seinem Gegenüber. Redet er weiter,
   *  meint er noch dieselbe Person. */
  rede(wer, an) { wer = ALIAS[wer] || wer; an = ALIAS[an] || an; const g = this.gespraech; if (!wer) this.gespraech = null; else if (!g || g.wer !== wer) this.gespraech = { wer, vorher: g ? g.wer : null }; if (wer) this.gespraech.an = an || (g && g.wer === wer ? g.an : null); }
  _figur(id) { return id === 'molinda' ? this.spieler : this.bosse.find(b => b.id === id && !b.stuerzt) || (id === 'monami' ? this.helferin : null); }
  _blick(id, f, sonst) {
    const g = this.gespraech; if (!g) return sonst;
    const o = id !== g.wer ? this._figur(g.wer) : (g.an && this._figur(g.an)) || (g.vorher && this._figur(g.vorher)) || (id !== 'molinda' ? this.spieler : this.bosse.find(b => !b.stuerzt) || this.gegner.find(q => !q.flieht && !q.weg) || this.helferin);
    return o && Math.hypot(o.x - f.x, o.y - f.y) > 6 ? richtung(o.x - f.x, o.y - f.y) : sonst;
  }
  /** Zwischenruf im Kampf: Kennung aus SPRUECHE (story.js); main.js zeigt ihn an. */
  sprich(id) { this.spruch = { id, alter: 0 }; }
  rauch(x, y, vx = 0, vy = -20, dauer = .95, mal = 1, tief = false) { this.effekte.push({ art: 'rauch', x, y, vx, vy, form: Math.floor(this.zufall() * 3), alter: 0, dauer, mal, tief }); }
  /** MOE Bombs sperren (rote Kreuze stempeln sich nacheinander über die Anzeige) oder wieder freigeben. */
  sperreBomben(an) { this.sperre = an ? { alter: 0, blink: 0 } : null; if (!an) this.melde('frei'); }
  buch(x, y) { this.beute.push({ x, y, alter: 0, buch: true }); }
  flamme(x, y, leben = 2.4) { this.flammen.push({ x, y, alter: 0, leben, r: 6 }); }
  bluehen(x, y, farbe) { this.effekte.push({ art: 'herz', x, y, farbe, alter: 0, dauer: .31 }); }
  holeHelferin() { this.helferin = { x: -50, y: H - 40, pause: 1.5, vogel: 5, seite: 1, blick: 6, ziel: 6, dreh: 0 }; }
  _insel(y) {
    const v = this.inselart = ((this.inselart ?? 0) + 1 + Math.floor(this.zufall() * (INSELN - 1))) % INSELN, links = this.inselLinks = this.inselLinks == null ? this.zufall() < .5 : !this.inselLinks;      // Seiten im Wechsel, sonst liegen hohe Inseln übereinander
    this.inseln.push({ v, x: links ? this.zwischen(-10, B * .36) : this.zwischen(B * .64, B + 10), y, tempo: this.zwischen(20, 27), leute: this._leute() });
    if (this.fanWartet > 0 && y < 0) { this.fanWartet--; const insel = this.inseln[this.inseln.length - 1], platz = FAN_PLATZ[v]; this.spawn('fan', { insel, platz, x: insel.x + platz[0], y: insel.y + platz[1] }); }
  }

  /** Wer steht auf dieser Insel? Meist einer, manchmal zwei; zwei Black Marketeers tuscheln gern miteinander, sonst sind es verschiedene. */
  _leute() {
    const r = this.schmuck, da = []; for (let nr = 0; nr < 2; nr++) if (r() < .55) da.push({ nr, lp: LEUTE_LP, blitz: 0, t: r() * 5, wer: LEUTE[Math.floor(r() * LEUTE.length)] });
    if (da.length === 2 && da[0].wer === da[1].wer && da[0].wer !== LEUTE[0]) da[1].wer = LEUTE[(LEUTE.indexOf(da[0].wer) + 1 + Math.floor(r() * 4)) % 5];
    return da;
  }

  // ── Himmel, Takt der Musik, Scheinwerfer ─────────────────────────────
  wechsle(thema, sofort = false) { if (thema === this.thema) return; this.themaAlt = this.thema; this.thema = thema; this.misch = sofort ? 1 : 0; }
  /** Schläge aus der Musik: musikZeit (Sekunden im Stück) setzt main.js, wenn das Hauptfenster sie kennt; sonst läuft eine eigene Uhr.
   *  `achtel` zählt halbe Schläge (läuft über das Schleifenende hinweg weiter), `phase` 0..1 = Lage im Schlag. */
  _takt() {
    const alt = this.beat; this.beat = this.musikZeit != null ? this.musikZeit * this.bpm / 60 : this.beat + DT * this.bpm / 60;
    if (Math.floor(this.beat * 2) !== Math.floor(alt * 2)) this.achtel++;
    this.phase = this.beat - Math.floor(this.beat);
    if (this.misch < 1) this.misch = Math.min(1, this.misch + DT / (this.mischDauer || 2.4));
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
      if ((l.y < (l.oben || 84) && l.vy < 0) || (l.y > H - 64 && l.vy > 0)) l.vy *= -1;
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
    if (this.sperre) { const q = this.sperre, k = Math.floor(q.alter / KREUZ_TAKT); q.alter += DT; q.blink = Math.max(0, q.blink - DT); if (Math.floor(q.alter / KREUZ_TAKT) !== k && k < Math.max(3, this.spieler.bomben)) this.melde('kreuz'); }
    this.ruhe = ruhe; this._takt(); this._kulisse(); this._effekte(); this._licht(ruhe);
    for (const [i, q] of this.taenzer.entries()) { const a = this.zeit * 3.2 + i / this.taenzer.length * Math.PI * 2; q.x = this.spieler.x + Math.cos(a) * 31; q.y = this.spieler.y + Math.sin(a) * 31; q.fehlt = Math.max(0, q.fehlt - DT); }
    if (ruhe) { const p = this.spieler; p.schutz = Math.max(0, p.schutz - DT); if (!this.titel && !p.taumelt) p.ziel = p.geht ?? this._blick('molinda', p, 6); wende(p); for (const b of this.bosse) { b.t += DT; b.blitz = Math.max(0, b.blitz - DT); if (b.qualmt) this._qualm(b); if (b.stuerzt) continue; b.ziel = b.geht ?? this._blick(b.id, b, b.ruheblick ?? 2); wende(b, .06); } if (p.y > 232 && !this.titel && !p.frei) p.y += (232 - p.y) * DT * 3;      // über dem Dialogfenster bleiben
      if (this.helferin) this._helferin(true);
      for (const g of this.gegner) if (!g.weg) { if (g.flieht) TYPEN[g.typ].tick(this, g); else { g.t += DT; if (g.kreis) this._kreis(g); if (g.insel) { g.x = g.insel.x + g.platz[0]; g.y = g.insel.y + g.platz[1]; } } }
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
    for (const i of this.inseln) for (const l of i.leute) l.blitz = Math.max(0, l.blitz - DT);
    for (const i of this.inseln) i.y += i.tempo * DT * Math.min(this.fahrt, 26);
    this.inseln = this.inseln.filter(i => i.y < H + 190);
    this.inselUhr -= DT * Math.min(this.fahrt, 26);
    if (this.inselUhr <= 0) { this.inselUhr = this.zwischen(5.5, 8.5); this._insel(-190); }
  }
  /** Gegner im Kessel um einen Punkt, Blick zur Mitte (Cutscenes): kreis = { x, y, rx, ry, a, v }. */
  _kreis(g) { const k = g.kreis; k.a += k.v * DT; g.x = k.x + Math.cos(k.a) * k.rx; g.y = k.y + Math.sin(k.a) * k.ry + Math.sin(g.t * 3) * 2; g.dir = richtung(k.x - g.x, k.y - g.y); }
  /** Eine angeschossene Figur: Rauch steigt auf, der Antrieb setzt aus, sie zittert. */
  _qualm(b) {
    const q = b.qualmt; q.rauch -= DT; q.peng -= DT; b.hopp = [Math.round(this.zwischen(-1, 1)), Math.round(Math.sin(b.t * 3) * 2 + this.zwischen(-.6, .6))];
    if (q.rauch <= 0) { q.rauch = .07; this.rauch(b.x + this.zwischen(-16, 16), b.y - 4, this.zwischen(-10, 10), -46); }
    if (q.peng <= 0) { q.peng = this.zwischen(.45, 1.1); b.blitz = .09; this.effekte.push({ art: 'einschlag', x: b.x + this.zwischen(-14, 14), y: b.y, alter: 0, dauer: .35 }); this.melde('stottern', { x: b.x }); }
  }
  _effekte() {
    for (const e of this.effekte) { e.alter += DT; if (e.vx) { e.x += e.vx * DT; e.y += e.vy * DT; } }
    this.effekte = this.effekte.filter(e => e.alter < e.dauer);
    if (this.finale) this.finale.schritt();
    this.hitze = Math.max(0, this.hitze - DT); if (this.spruch) this.spruch.alter += DT;
  }

  _spieler(ein) {
    const p = this.spieler, w = this.werte;
    if (p.tot) return;
    const l = Math.hypot(ein.x, ein.y) || 1, f = Math.max(1, l);
    p.vx = ein.x / f * w.tempo; p.vy = ein.y / f * w.tempo;
    p.x = klemm(p.x + p.vx * DT, 14, B - 14); p.y = klemm(p.y + p.vy * DT, 30, H - 20);
    p.ziel = ein.schuss ?? (ein.x || ein.y ? richtung(ein.x, ein.y) : p.ziel); wende(p); p.schutz = Math.max(0, p.schutz - DT); p.schussPause -= DT;
    if (ein.schuss != null && p.schussPause <= 0) {
      p.schussPause = Math.max(p.schussPause, -DT) + 1 / (w.frequenz * (this.rampeUhr > 0 ? 2 : 1) * (this.streifUhr > 0 ? w.streif || 1 : 1));      // Rest mitnehmen, sonst frisst das Runden auf ganze Bilder Schüsse
      const krit = w.krit && ++this.salve % w.krit === 0, gr = Math.min(5, w.schussGroesse + (krit ? 2 : 0));
      const [dx, dy] = EINHEIT[ein.schuss], n = w.herzenProSchuss;
      const neu = (x, y, ex, ey, o) => this.schuesse.push({ x, y, vx: ex * w.schussTempo, vy: ey * w.schussTempo, gr: w.schussGroesse, r: HERZ_R[w.schussGroesse] + 2, schaden: w.schaden, durch: w.durch, lenk: w.lenk, sprung: w.sprung, wand: w.sprung, teil: w.teil, farbe: 'molinda', ...o });
      for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * 13; neu(p.x + dx * 12 - dy * s, p.y + dy * 12 + dx * s, dx, dy, { gr, r: HERZ_R[gr] + 2, schaden: w.schaden * (krit ? 3 : 1), krit }); }
      if (w.hinten) neu(p.x - dx * 12, p.y - dy * 12, -dx, -dy);
      if (w.winkel) { const a = Math.atan2(dy, dx) + w.winkel * (this.seite = this.seite > 0 ? -1 : 1); neu(p.x + Math.cos(a) * 12, p.y + Math.sin(a) * 12, Math.cos(a), Math.sin(a)); }
      this.melde('schuss', { x: p.x });
    }
    this.rampeUhr -= DT; this.streifUhr -= DT;
    if (w.vogel && (this.vogelUhr -= DT) <= 0) { const z = this.naechstes(p.x, p.y); if (z) { this.vogelUhr = w.vogel; const a = Math.atan2(z.y - p.y, z.x - p.x); this.schuesse.push({ x: p.x, y: p.y + 10, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 11, schaden: 2, vogel: true, farbe: 'weiss', dir: richtung(Math.cos(a), Math.sin(a)) }); this.melde('vogel', { x: p.x }); } }
    if (this.friede) ein.bombe = false;
    if (ein.bombe && this.sperre) { this.sperre.blink = .4; this.melde('gesperrt'); ein.bombe = false; }
    if (ein.bombe && p.bomben > 0 && this.hitze <= 0) { p.bomben--; this.moe(p.x, p.y - 8); }      // geht sofort hoch (Spielgestalter 31.12.2026); geworfen wird nur noch in Szenen (`bomben`)
  }

  _helferin(ruhe) {
    const m = this.helferin, p = this.spieler;
    if (m.frei) { m.ziel = m.geht ?? this._blick('monami', m, 6); wende(m, .05); return; }      // eine Szene führt sie
    if (m.zurueck) { m.y += m.zurueck * DT; m.zurueck = Math.min(520, m.zurueck + 500 * DT); return; }      // abgehängt (Rammflug)
    const s = p.x > B - 110 ? -1 : p.x < 110 ? 1 : m.seite; m.seite = s;
    const zx = p.x + s * 62, zy = klemm(p.y + 16, 40, H - 26);
    m.x += (zx - m.x) * Math.min(1, DT * 2.6); m.y += (zy - m.y) * Math.min(1, DT * 2.6);
    const ziel = ruhe ? null : this.naechstes(m.x, m.y);
    if (ziel) schaue(m, ziel.x - m.x, ziel.y - m.y); else m.ziel = ruhe ? this._blick('monami', m, 6) : p.ziel;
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
  /** Fußpunkt eines Zuschauers im Feld (oder null, wenn diese Inselform den Platz nicht hat). */
  wo(insel, l) { const f = FORMEN[this.thema] || FORMEN.stufe, q = LEUTE_PLATZ[f[insel.v % f.length]][l.nr]; return q && !l.weg ? [Math.round(insel.x) + q[0], Math.round(insel.y) + q[1]] : null; }
  /** Trifft etwas bei (x, y) mit Radius r einen Zuschauer? */
  _zuschauer(x, y, r, schaden) {
    for (const i of this.inseln) for (const l of i.leute) {
      const q = this.wo(i, l); if (!q || quad(q[0] - x) + quad(q[1] - 12 - y) > quad(r + 11)) continue;
      l.lp -= schaden; l.blitz = .1; if (l.lp > 0) { this.melde('treffer', { x }); return true; }
      l.weg = true; const [fx, fy] = q; this.punkte += LEUTE_PUNKTE; this.effekte.push({ art: 'puff', x: fx, y: fy - 12, alter: 0, dauer: .45 }, { art: 'punkte', text: '+' + LEUTE_PUNKTE, x: fx, y: fy - 30, alter: 0, dauer: .9 }); this.melde('besiegt', { typ: 'zuschauer', x: fx });
      const w = this.zufall() * (this.bosse.length ? 2 : 1), wo = { x: klemm(fx, 20, B - 20), y: klemm(fy - 14, 20, H - 60), alter: 0 };      // im Bosskampf nur halb so oft, sonst sammelt man dort endlos
      if (w < LEUTE_HERZ + LEUTE_BOMBE) { this.beute.push(w < LEUTE_HERZ ? { ...wo, herz: true } : wo); this.melde('beuteFaellt', { x: fx }); }
      return true;
    }
    return false;
  }
  naechstes(x, y) {
    let b = null, bd = 1e9;
    for (const g of [...this.gegner, ...this.bosse]) if (!g.weg && !g.unverwundbar && g.x > 0 && g.x < B && g.y > 0 && g.y < H) { const d = quad(g.x - x) + quad(g.y - y); if (d < bd) { bd = d; b = g; } }
    return b;
  }

  // Wellen: siehe level.js. Jede Zeile { t, tu(spiel) } feuert einmal.
  /** Ruhe vor einer Szene: nichts mehr werfen; eine MOE Bomb, die schon fliegt, kommt zurück, damit sie nicht mitten in die Szene platzt. */
  haltein() { this.friede = true; this.spieler.bomben = Math.min(MAX_BOMBEN, this.spieler.bomben + this.bomben.length); this.bomben = []; }
  starteWellen(liste) { this.rede(null); this.friede = false; this.wellen = { liste: [...liste].sort((a, b) => a.t - b.t), uhr: 0, nr: 0 }; }
  get wellenFertig() { return !this.wellen || this.wellen.nr >= this.wellen.liste.length; }
  _wellen() { const w = this.wellen; w.uhr += DT; while (w.nr < w.liste.length && w.liste[w.nr].t <= w.uhr) w.liste[w.nr++].tu(this); }

  _geschosse() {
    const draussen = (s, r = 24) => s.x < -r || s.x > B + r || s.y < -r || s.y > H + r;
    for (const s of this.schuesse) { if (s.warte > 0) { s.warte -= DT; continue; } if (s.lenk) this._lenke(s); s.x += s.vx * DT; s.y += s.vy * DT;
      if (s.wand > 0 && (s.x < 4 || s.x > B - 4 || s.y < 4 || s.y > H - 4)) { s.wand--; if (s.x < 4 || s.x > B - 4) s.vx = -s.vx; else s.vy = -s.vy; s.x = klemm(s.x, 4, B - 4); s.y = klemm(s.y, 4, H - 4); s.schon = null; }      // Yarn Ball: prallt vom Rand ab
      if (s.leben != null && (s.leben -= DT) <= 0) { s.weg = true; this.bluehen(s.x, s.y, s.farbe); }
      if (draussen(s)) s.weg = true; }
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
  /** Herz sanft zum nächsten Ziel drehen, aber nur, wenn es ungefähr in Flugrichtung liegt. */
  _lenke(s) {
    const z = this.naechstes(s.x, s.y); if (!z) return; const a = Math.atan2(s.vy, s.vx); let d = Math.atan2(z.y - s.y, z.x - s.x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1) return;
    const n = a + klemm(d, -s.lenk * DT, s.lenk * DT), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v;
  }
  explosion(x, y) {
    this.effekte.push({ art: 'explosion', x, y, alter: 0, dauer: .5 }); this.melde('explosion', { x });
    if (Math.hypot(this.spieler.x - x, this.spieler.y - y) < 30) this.verletze();
  }

  /** MOE Bomb: räumt den Schirm. */
  moe(x, y) {
    this.effekte.push({ art: 'moe', x: x, y, alter: 0, dauer: 1.25 }); this.melde('moe'); this.hitze = .5; this.rampeUhr = this.werte.rampe; this.spieler.schutz = Math.max(this.spieler.schutz, this.werte.bombeSchutz);
    for (const h of this.feind) this.bluehen(h.x, h.y, h.farbe);
    this.feind = [];
    for (const f of this.flammen) f.alter = Math.max(f.alter, f.leben - FLAMME_AUS);
    for (const g of this.gegner) if (g.x > -20 && g.x < B + 20 && g.y > -20 && g.y < H + 20) this.besiege(g);
    for (const i of this.inseln) for (const l of i.leute) { const q = this.wo(i, l); if (q && q[0] > 0 && q[0] < B && q[1] > 0 && q[1] < H) this._zuschauer(q[0], q[1] - 12, 0, 99); }
    for (const o of this.bosse) o.treffer(this, BOMBE_SCHADEN * this.werte.schaden * this.werte.bombeKraft);
  }
  _bomben() {
    for (const b of this.bomben) {
      b.alter += DT; b.y -= BOMBE_TEMPO * DT;
      if (b.alter < BOMBE_FLUG && b.y > 40) continue;
      b.weg = true; this.moe(b.x, b.y);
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
    if (p.herzen <= 0 && this.zugabe > 0) {              // Encore: Vorhang wieder auf
      this.zugabe--; p.herzen = 2; p.schutz = 3.5; for (const h of this.feind) this.bluehen(h.x, h.y, h.farbe); this.feind = []; this.effekte.push({ art: 'punkte', text: 'Encore!', x: p.x, y: p.y - 28, alter: 0, dauer: 1.6 }); this.melde('zugabe'); return;
    }
    if (p.herzen <= 0) { p.tot = true; this.melde('tot'); this.effekte.push({ art: 'puff', x: p.x, y: p.y, alter: 0, dauer: .45 }); }
  }

  _schaden(g, n) { if (g.weg) return; g.lp -= n; g.blitz = .1; if (g.lp <= 0) this.besiege(g); else this.melde('treffer', { x: g.x }); }
  /** Was ein Herz beim Treffer noch anstellt: platzen (knall), sich teilen (teil), zum nächsten Ziel springen (sprung), durchschlagen (durch; nie durch Bosse). */
  _einschlag(s, ziel, boss) {
    const w = this.werte; this.bluehen(s.x, s.y, s.farbe); (s.schon = s.schon || []).push(ziel);
    if (w.knall && !s.vogel && !s.splitter) {
      for (const g of this.gegner) if (g !== ziel && !g.weg && !g.flieht && quad(g.x - s.x) + quad(g.y - s.y) < quad(w.knall + g.r)) this._schaden(g, s.schaden * .5);
      for (const o of this.bosse) if (o !== ziel && !o.unverwundbar && o.beruehrt(s.x, s.y, w.knall)) o.treffer(this, s.schaden * .5);
      for (let i = 0; i < 6; i++) this.effekte.push({ art: 'herz', x: s.x + Math.cos(i * 1.05) * w.knall * .6, y: s.y + Math.sin(i * 1.05) * w.knall * .6, farbe: i % 2 ? 'gold' : 'molinda', alter: 0, dauer: .31 }); this.melde('knall', { x: s.x });
    }
    if (s.teil) { const a = Math.atan2(s.vy, s.vx); for (const d of [-.65, .65]) this.splitter.push({ x: s.x, y: s.y, vx: Math.cos(a + d) * 330, vy: Math.sin(a + d) * 330, gr: 0, r: 5, schaden: s.schaden * .4, lenk: s.lenk, farbe: 'molinda', schon: [ziel], leben: .75, splitter: true }); this.melde('teilt', { x: s.x }); }
    if (s.sprung > 0) {
      let z = null, bd = quad(210); for (const g of [...this.gegner, ...this.bosse]) { if (g.weg || g.flieht || g.unverwundbar || s.schon.includes(g) || g.y < 0 || g.y > H || g.x < 0 || g.x > B) continue; const d = quad(g.x - s.x) + quad(g.y - s.y); if (d < bd) { bd = d; z = g; } }
      if (z) { const a = Math.atan2(z.y - s.y, z.x - s.x), v = Math.hypot(s.vx, s.vy); s.sprung--; s.teil = 0; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; return; }
    }
    if (s.durch > 0 && !boss) s.durch--; else s.weg = true;
  }
  /** Backup Dancers: fangen feindliche Herzen ab und stoßen Gegner; danach wachsen sie in 3,5 Sekunden nach. */
  _tanz() {
    for (const q of this.taenzer) {
      if (q.fehlt > 0) continue;
      const h = this.feind.find(h => !h.weg && !h.harmlos && quad(h.x - q.x) + quad(h.y - q.y) < quad(h.r + 9)), g = !h && this.gegner.find(g => !g.weg && !g.harmlos && quad(g.x - q.x) + quad(g.y - q.y) < quad(g.r + 7)), o = !h && !g && this.bosse.find(o => !o.unverwundbar && o.beruehrt(q.x, q.y, 6));
      if (h) h.weg = true; else if (g) this._schaden(g, 2); else if (o) o.treffer(this, 2); else continue;
      q.fehlt = 3.5; this.bluehen(q.x, q.y, 'molinda'); this.melde('taenzer', { x: q.x });
    }
    this.feind = this.feind.filter(h => !h.weg);
  }

  _treffer() {
    const p = this.spieler;
    for (const s of this.schuesse) {
      if (s.weg || s.warte > 0) continue;
      for (const g of this.gegner) {
        if (g.weg || (s.schon && s.schon.includes(g)) || quad(g.x - s.x) + quad(g.y - s.y) > quad(g.r + s.r)) continue;
        this._schaden(g, s.schaden); this._einschlag(s, g); break;
      }
      if (!s.weg && this._zuschauer(s.x, s.y, s.r, s.schaden)) { this.bluehen(s.x, s.y, s.farbe); s.weg = true; }
      if (s.weg) continue;
      for (const o of this.bosse) if (!o.unverwundbar && !(s.schon && s.schon.includes(o)) && o.beruehrt(s.x, s.y, s.r)) { o.treffer(this, s.schaden); this._einschlag(s, o, true); break; }
    }
    this.schuesse.push(...this.splitter.splice(0));
    this._tanz();
    this.schuesse = this.schuesse.filter(s => !s.weg);
    for (const h of this.feind) {                      // Herzen eines geplatzten Superfans treffen jeden
      if (!h.neutral || h.weg) continue;
      const g = this.gegner.find(q => !q.weg && !q.flieht && quad(q.x - h.x) + quad(q.y - h.y) < quad(q.r + h.r)), o = !g && this.bosse.find(q => !q.unverwundbar && q.beruehrt(h.x, h.y, h.r));
      if (g) { g.lp -= FAN_SCHADEN; g.blitz = .1; if (g.lp <= 0) this.besiege(g); else this.melde('treffer', { x: g.x }); } else if (o) o.treffer(this, FAN_SCHADEN); else continue;
      h.weg = true; this.bluehen(h.x, h.y, h.farbe);
    }
    if (this.werte.streif && !p.tot) for (const h of this.feind) {      // Beinahe-Treffer: war ganz nah und ist nun vorbei
      if (h.harmlos || h.gestreift) continue; const nah = quad(h.x - p.x) + quad(h.y - p.y) < quad(h.r + p.r + 13);
      if (nah) h.nah = true; else if (h.nah) { h.gestreift = true; this.streifUhr = Math.min(4, Math.max(0, this.streifUhr) + 1); this.melde('streif', { x: p.x }); }
    }
    if (p.tot || p.schutz > 0) return;
    for (const h of this.feind) if (!h.harmlos && quad(h.x - p.x) + quad(h.y - p.y) < quad(h.r + p.r)) { h.weg = true; this.bluehen(h.x, h.y, h.farbe); this.verletze(); return; }
    for (const g of this.gegner) if (!g.weg && !g.harmlos && quad(g.x - p.x) + quad(g.y - p.y) < quad(g.r + p.r - 1)) { this.verletze(); g.lp--; if (g.lp <= 0) this.besiege(g); return; }
    for (const o of this.bosse) if (!o.harmlos && o.beruehrt(p.x, p.y, 0)) { this.verletze(); return; }
    for (const f of this.flammen) if (!f.harmlos && f.alter < f.leben - FLAMME_AUS && f.alter > .08 && quad(f.x - p.x) + quad(f.y - p.y) < quad(f.r + p.r - 1)) { this.verletze(); return; }
  }

  /** Kampfpause (vor und nach Bossen): Gegner fliehen, Geschosse und Flammen bleiben in der Luft, treffen aber nicht mehr. */
  raeume() {
    this.haltein(); this.spruch = null; this.warnungen = []; this.laeufer = []; this.lichtAus();
    this.bosse = this.bosse.filter(b => !b.stoer);
    for (const h of this.feind) h.harmlos = true;
    for (const f of this.flammen) f.harmlos = true;
    for (const g of this.gegner) g.flieht = true;
  }
  /** Kampfbeginn: Was harmlos noch herumfliegt, verblüht, damit es niemand mit echten Geschossen verwechselt. */
  kampfbeginn() {
    this.rede(null); this.friede = false;
    for (const h of this.feind) if (h.harmlos) { h.weg = true; this.bluehen(h.x, h.y, h.farbe); }
    this.feind = this.feind.filter(h => !h.weg);
    for (const f of this.flammen) if (f.harmlos) f.alter = Math.max(f.alter, f.leben - FLAMME_AUS);
  }
}
