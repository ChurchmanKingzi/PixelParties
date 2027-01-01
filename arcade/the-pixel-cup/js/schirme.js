// THE PIXEL CUP, Anzeige rund um den Kampf: Kampfanzeige (Lebensbalken, Runden, Fähigkeiten mit ihrem Ablauf), Auswahl von Kämpfer und Arena, Ansagen.
// Die Leinwand hat 640×360 Pixel; die Welt (bild.js) liegt doppelt so groß darunter, alles hier in einfacher Größe.
import { text, breite, umbruch } from '../../shared/schrift.js';
import { rahmen, raster, balken } from '../../shared/kasten.js';
import { Bild } from './bild.js';
import { Figur } from './figur.js';
import { Kampf } from './kampf.js';
import { HELDEN, KOEPFE, TASTEN, abschnitte } from './helden.js';
import { ARENEN } from './arenen.js';
export const B = 640, H = 360, SPIELER = '#1ca9fd', CPU = '#e73b41';
const GOLD = ['#fff196', '#fad54a', '#f9ac20', '#ee6428'], HELL = '#f7e0b5', MATT = '#a89370';
const flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ABSCHNITT = [['#fad54a', '#be680e'], ['#e73b41', '#8b0d0d'], ['#4e82cb', '#14285a']], ABSCHNITT_NAME = ['Startup', 'Hit', 'End lag'];

export class Schirme {
  /** blaetter: Name → {bild, m}; figurblaetter: Held → Bewegung → m; bilder: Name → Bild. */
  constructor(g, blaetter, figurblaetter, bilder) { Object.assign(this, { g, b: blaetter, fb: figurblaetter, bilder, lager: {}, spur: [1, 1], knoepfe: [], probe: null }); }

  // ── kleine Bilder aus den Blättern ──
  /** Kopf eines Kämpfers (28×28), auf Wunsch in Ersatzfarben und gespiegelt. */
  kopf(id, ersatz = false, links = false) {
    const k = ['kopf', id, ersatz, links].join(); if (this.lager[k]) return this.lager[k];
    const m = this.fb[id].idle, c = flaeche(28, 28), g = c.getContext('2d'), M = new Bild(g, this.b), q = ersatz ? M.ersatz(id + '-idle') : this.b[id + '-idle'].bild, r = m.reihen.indexOf(links ? 'r3' : 'r1');
    g.drawImage(q, 18, r * 64 + (id === 'bartas' ? 20 : 13), 28, 28, 0, 0, 28, 28); return this.lager[k] = c;
  }
  /** Symbol einer Fähigkeit (34×34): die Bewegung selbst bzw. ihr Effekt. */
  symbol(id, t, ersatz = false) {
    const k = ['symbol', id, t, ersatz].join(); if (this.lager[k]) return this.lager[k];
    const c = flaeche(34, 34), g = c.getContext('2d'), M = new Bild(g, this.b), fx = (n, i, x, y) => { const q = this.b['fx-' + n]; M.zelle(q, 0, i, x - q.m.anker[0], y - q.m.anker[1]); };
    g.fillStyle = '#14285a'; g.fillRect(0, 0, 34, 34); g.fillStyle = raster(g, '#2b457e', 8); g.fillRect(0, 0, 34, 14); g.fillStyle = raster(g, '#08060c', 7); g.fillRect(0, 22, 34, 12);
    const fig = (anim, teil, blick, x, y) => { const f = new Figur(id, this.fb[id], x, y, blick); f.ersatz = ersatz; f.uhr = .3; f.starte(anim, 9); f.ereignisse = []; const [a] = f.blatt.teile[teil] || [f.blatt.marken.schlag]; f.bild = a; f.teil = 'schleife'; f.hoehe = 0; f.z = 0; M.figur(f); };
    if (id === 'monia') ({ w: () => { const q = this.b['fx-stern']; M.zelle(q, 0, 2, 7, 7); }, a: () => fig('a', 'sturz', 2, 17, 32), s: () => fig('s', 'schleife', 0, 21, 31), d: () => fig('d', 'schlag', 0, 13, 32) })[t]();
    else ({ w: () => fx('kreuz', 2, 17, 17), a: () => { g.drawImage(this.b['fx-explosion-gross'].bild, 3 * this.b['fx-explosion-gross'].m.frameWidth + this.b['fx-explosion-gross'].m.anker[0] - 17, this.b['fx-explosion-gross'].m.anker[1] - 30, 34, 34, 0, 0, 34, 34); fig('los', 'schlag', 2, 17, 33); }, s: () => { fx('kreuz', 2, 8, 23); fx('kreuz', 2, 27, 23); fx('kreuz', 2, 17, 10); }, d: () => { fx('faustknall', 1, 27, 18); fig('d', 'schlag', 0, 11, 32); } })[t]();
    return this.lager[k] = c;
  }
  pokal(x, y, an = true) {      // Rundensieg: kleiner Pokal, 9×9
    const g = this.g, M = ['.hgggggo.', 'ghgggggoo', 'g.hgggo.o', '.ghgggoo.', '..hgggo..', '...hgo...', '....g....', '...ggo...', '..ggggo..'], F = an ? { h: '#fff196', g: '#fad54a', o: '#be680e' } : { h: '#3e3e51', g: '#291f3d', o: '#1a1a2e' };
    M.forEach((z, j) => [...z].forEach((c, i) => { if (c === '.') return; g.fillStyle = '#08060c'; g.fillRect(x + i - 1, y + j - 1, 3, 3); })); M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } }));
  }

  // ── Kampfanzeige ──
  anzeige(duell, dt) {
    const g = this.g, k = duell.k; for (const [y, h, n] of [[0, 44, 11], [44, 6, 8], [50, 5, 5], [55, 4, 2]]) { g.fillStyle = raster(g, '#08060c', n); g.fillRect(0, y, B, h); }
    k.figuren.forEach((f, i) => {
      const rechts = i === 1, x = rechts ? B - 12 - 62 : 12, farbe = rechts ? CPU : SPIELER, an = f.lp / f.lpMax; this.spur[i] = this.spur[i] < an ? an : Math.max(an, this.spur[i] - dt * .5);
      rahmen(g, x, 10, 62, 62, farbe); g.drawImage(this.kopf(f.id, f.ersatz, rechts), x + 3, 13, 56, 56);
      const w = 200, bx = rechts ? x - 8 - w : x + 70, n = HELDEN[f.id].name; if (rechts) { g.save(); g.translate(2 * bx + w, 0); g.scale(-1, 1); } balken(g, bx, 26, w, 12, an, this.spur[i], an < .25 ? ['#ff8566', '#e73b41', '#8b0d0d'] : rechts ? ['#ff8566', '#ee6428', '#8b0d0d'] : ['#b3e8f9', '#1ca9fd', '#02398c']); if (rechts) g.restore();
      text(g, n, rechts ? bx + w : bx, 13, { an: rechts ? 'r' : 'l', farbe: '#ffffff' }); const nw = breite(n) + 8; text(g, rechts ? 'CPU' : 'You', rechts ? bx + w - nw : bx + nw, 13, { an: rechts ? 'r' : 'l', farbe: farbe }); text(g, `${f.lp}/${f.lpMax}`, rechts ? bx : bx + w, 13, { an: rechts ? 'l' : 'r', farbe: HELL });
      for (let s = 0; s < 2; s++) this.pokal(rechts ? bx + w - 11 - s * 16 : bx + 2 + s * 16, 45, duell.siege[i] > s);
    });
    text(g, 'Round', B / 2, 14, { an: 'm', farbe: MATT }); text(g, String(duell.runde), B / 2, 26, { an: 'm', gross: 3, farbe: GOLD });
    this.leiste(duell.ich);
  }
  /** Die vier Fähigkeiten des Spielers. Sie sind immer bereit; läuft gerade eine, zeigt ihr Kästchen unten den Ablauf (gelb Startup, rot Treffer, blau End-Lag) und die
   *  anderen sind so lange abgedunkelt. Nach einem Treffer ist sofort wieder alles hell: nachsetzen! */
  leiste(f) {
    const g = this.g, S = 42, y = H - S - 12, x0 = Math.round(B / 2 - (4 * S + 3 * 6) / 2), frei = f.bereit;
    TASTEN.forEach((t, i) => {
      const x = x0 + i * (S + 6), jetzt = f.aktiv && f.taste === t, hell = frei || jetzt; rahmen(g, x, y, S, S, jetzt ? '#ffffff' : hell ? '#fad54a' : '#4e3f2e'); g.drawImage(this.symbol(f.id, t, f.ersatz), x + 4, y + 4); if (!hell) { g.fillStyle = raster(g, '#08060c', 9); g.fillRect(x + 4, y + 4, 34, 34); }
      if (jetzt) this.ablauf(f.id, t, x + 4, y + 33, 34, f.seitDruck);
      g.fillStyle = '#08060c'; g.fillRect(x - 3, y - 5, 15, 13); g.fillStyle = hell ? '#fad54a' : '#6b4a2a'; g.fillRect(x - 2, y - 4, 13, 11); g.fillStyle = raster(g, hell ? '#be680e' : '#3a2412', 8); g.fillRect(x - 2, y + 4, 13, 3); text(g, t.toUpperCase(), x + 4.5, y - 2, { an: 'm', farbe: '#270d0c', kontur: null });
    });
  }
  /** Balken mit den drei Abschnitten einer Fähigkeit, w Pixel breit (fehlt w: 62 Pixel je Sekunde); seit = vergangene Sekunden, der Rest bleibt dunkel. Rückgabe: Breite. */
  ablauf(id, t, x, y, w = 0, seit = Infinity) {
    const g = this.g, L = abschnitte(id, t), ganz = L[0] + L[1] + L[2]; w = w || Math.round(ganz * 62); let a = 0; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, w + 2, 7);
    L.forEach((s, i) => { const von = Math.round(a / ganz * w), bis = Math.round((a + s) / ganz * w), da = Math.max(von, Math.min(bis, Math.round(seit === Infinity ? w : seit / ganz * w))), [hell, dunkel] = ABSCHNITT[i]; g.fillStyle = raster(g, dunkel, 7); g.fillRect(x + von, y, bis - von, 5); g.fillStyle = hell; g.fillRect(x + von, y, da - von, 5); g.fillStyle = raster(g, dunkel, 8); g.fillRect(x + von, y + 3, da - von, 2); g.fillStyle = raster(g, '#ffffff', 8); g.fillRect(x + von, y, da - von, 1); a += s; });
    return w;
  }
  /** Große Ansage in der Mitte; k = 0..1 wie weit sie schon da ist. */
  ansage(t, y, gross, farben = GOLD, k = 1) { const g = this.g, h = 12 * gross + 10; g.fillStyle = raster(g, '#08060c', 9 * k); g.fillRect(0, y - 2 * gross - 2, B, h); g.fillStyle = farben[1]; g.fillRect(0, y - 2 * gross - 3, Math.round(B * k), 1); g.fillRect(B - Math.round(B * k), y - 2 * gross - 2 + h, Math.round(B * k), 1); text(g, t, B / 2, y, { an: 'm', gross, farbe: farben, kontur: '#270d0c' }); }

  // ── Auswahl ──
  grund(t, unter) {
    const g = this.g; if (!this.lager.grund) { const c = this.lager.grund = flaeche(B, H), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(this.bilder.titel, 0, 0, 320, 180, 0, 0, B, H); q.fillStyle = raster(q, '#08060c', 11); q.fillRect(0, 0, B, H); q.fillStyle = raster(q, '#14285a', 5); q.fillRect(0, 0, B, H); }
    g.drawImage(this.lager.grund, 0, 0); text(g, t, B / 2, 16, { an: 'm', gross: 3, farbe: GOLD, kontur: '#270d0c' }); if (unter) text(g, unter, B / 2, 344, { an: 'm', farbe: MATT });
  }
  /** Vorführung: der gewählte Kämpfer und ein Trainingspartner, der alles abbekommt (niemand verliert Lebenspunkte). W A S D zeigen je eine Fähigkeit (`zeige`). */
  _probe(id, ersatz, dt) {
    const k = id + ersatz;
    if (!this.probe || this.probe.k !== k) {
      const kampf = new Kampf(this.fb, { rand: [134, 104, 268, 186] }), c = flaeche(150, 108); kampf.ewig = true; this.probe = { k, kampf, f: kampf.dazu(id, 176, 152, 2, ersatz), ziel: kampf.dazu(KOEPFE.find(q => q !== id) || id, 214, 152, 4), wunsch: null, taste: null, fern: 0, rest: 0, c, m: new Bild(c.getContext('2d'), this.b) };
    }
    const p = this.probe, { f, ziel, kampf } = p, geh = (a, x, y) => { const dx = x - a.x, dy = (y - a.y) / .8; if (Math.hypot(dx, dy) > 5 || (a.anim !== 'idle' && Math.hypot(dx, dy) > 2)) a.gehe(dx, dy); else a.gehe(0, 0); };
    if (p.wunsch && f.bereit) {
      const t = p.wunsch; p.wunsch = null; if (Math.abs(f.y - 152) < 8 && f.x < ziel.x) { f.y += (152 - f.y) * .5; } if (kampf.faehigkeit(f, t, id === 'monia' && t === 'a' ? 2 : 0)) { p.taste = t; p.fern = id === 'bartas' && t === 's' ? 74 : 0; }      // das Dreierkreuz liegt weiter draußen: der Partner läuft hinein
    }
    if (f.frei) { p.taste = kampf.kreuze.length ? p.taste : null; geh(f, 176, 152); if (f.anim === 'idle' && !p.taste) f.blick = 2; } if (!kampf.kreuze.length && f.frei) p.fern = 0;
    if (ziel.frei) { geh(ziel, 176 + (p.fern || 30), 152); if (ziel.anim === 'idle') ziel.blick = 4; } ziel.schutz = f.schutz = 0;
    for (p.rest += dt; p.rest >= 1 / 60; p.rest -= 1 / 60) kampf.schritt(1 / 60); for (const [n, x] of kampf.klaenge.splice(0)) if (n !== 'schritt' && this.beiKlang) this.beiKlang(n, x);
    const g = p.c.getContext('2d'), r = kampf.ruckeln; g.setTransform(1, 0, 0, 1, -125 + (r > .5 ? Math.round(Math.sin(kampf.zeit * 90) * r * .3) : 0), -86); g.drawImage(this.bilder['arena-ring'], 0, 0); p.m.kampf(kampf); g.setTransform(1, 0, 0, 1, 0, 0);
    return p;
  }
  /** Eine Fähigkeit vorführen. */
  zeige(t) { if (this.probe) this.probe.wunsch = t; }
  /** wer: 0 = der Spieler wählt sich, 1 = er wählt den Gegner (ersatz, wenn es derselbe ist). */
  kaempfer(wer, nr, ichId, zeit, dt) {
    const g = this.g, id = KOEPFE[nr], h = HELDEN[id], ersatz = wer === 1 && id === ichId, p = this._probe(id, ersatz, dt), farbe = wer ? CPU : SPIELER;
    this.grund(wer ? 'Choose your opponent' : 'Choose your fighter', 'Arrows / Mouse: switch      W A S D: show skill      Enter / Click: choose      Esc: back');
    rahmen(g, 22, 48, 308, 224, farbe); g.drawImage(p.c, 26, 52, 300, 216);
    text(g, h.voll, 34, 60, { farbe: '#ffffff' }); text(g, `${h.lp} HP`, 318, 60, { an: 'r', farbe: GOLD }); if (ersatz) text(g, 'Mirror match!', 34, 74, { farbe: '#fad54a' });
    rahmen(g, 340, 48, 278, 224, MATT);
    this.felder = []; TASTEN.forEach((t, i) => { this.felder.push([344, 53 + i * 42, 270, 41]); const q = h.faehig[t], y = 56 + i * 42, an = p.taste === t; if (an) { g.fillStyle = raster(g, farbe, 6); g.fillRect(344, y - 3, 270, 41); } g.fillStyle = '#08060c'; g.fillRect(348, y - 1, 36, 36); g.drawImage(this.symbol(id, t, ersatz), 349, y); text(g, t.toUpperCase(), 392, y, { farbe: '#fad54a' }); text(g, q.name, 404, y, { farbe: '#ffffff' }); const bw = Math.round(abschnitte(id, t).reduce((a, c) => a + c, 0) * 62); this.ablauf(id, t, 608 - bw, y + 1); umbruch(q.text, 212).slice(0, 2).forEach((z, j) => text(g, z, 392, y + 12 + j * 11, { farbe: HELL })); });
    let lx = 34; ABSCHNITT_NAME.forEach((n, i) => { g.fillStyle = '#08060c'; g.fillRect(lx - 1, 253, 9, 9); g.fillStyle = ABSCHNITT[i][0]; g.fillRect(lx, 254, 7, 7); g.fillStyle = raster(g, ABSCHNITT[i][1], 8); g.fillRect(lx, 258, 7, 3); text(g, n, lx + 12, 254, { farbe: '#ffffff' }); lx += breite(n) + 24; }); if (TASTEN.some(t => h.faehig[t].treff)) text(g, 'A hit cancels the end lag: follow up!', 34, 240, { farbe: '#fad54a' });
    text(g, h.passiv[0] + ':', 350, 230, { farbe: '#fad54a' }); umbruch(h.passiv[1], 250).slice(0, 2).forEach((z, j) => text(g, z, 350, 242 + j * 11, { farbe: HELL }));
    this.knoepfe = []; const n = 6, S = 52, x0 = B / 2 - (n * S + (n - 1) * 8) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (S + 8), y = 283, da = KOEPFE[i], an = i === nr; rahmen(g, x, y, S, S, !da ? '#291f3d' : an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : farbe) : MATT, da ? '#14285a' : '#12101f'); if (!da) { text(g, '?', x + S / 2, y + 16, { an: 'm', gross: 2, farbe: '#3e3e51' }); continue; }
      g.drawImage(this.kopf(da, wer === 1 && da === ichId), 2, 2, 22, 22, x + 4, y + 4, 44, 44); this.knoepfe.push([x, y, S, S]); if (wer === 1 && da === ichId) text(g, 'You', x + S / 2, y + S - 11, { an: 'm', farbe: SPIELER });
    }
  }
  arena(nr, ich, gegner, zeit) {
    const g = this.g, K = Object.keys(ARENEN), W = 190; this.grund('Choose your arena', 'Arrows / Mouse: switch      Enter / Click: fight!      Esc: back'); this.knoepfe = [];
    K.forEach((k, i) => { const a = ARENEN[k], x = 20 + i * 205, y = 56, an = i === nr; rahmen(g, x, y, W, 126, an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : '#fad54a') : MATT); g.drawImage(this.bilder[a.bild + '-klein'], x + 4, y + 4); if (!an) { g.fillStyle = raster(g, '#08060c', 7); g.fillRect(x + 4, y + 4, 182, 118); } text(g, a.name, x + W / 2, y + 136, { an: 'm', farbe: an ? '#ffffff' : MATT }); this.knoepfe.push([x, y, W, 126]); });
    text(g, ARENEN[K[nr]].text, B / 2, 214, { an: 'm', farbe: HELL });
    for (const [id, x, r, f, n] of [[ich, B / 2 - 150, 0, SPIELER, 'You'], [gegner, B / 2 + 94, 1, CPU, 'CPU']]) { rahmen(g, x, 246, 56, 56, f, '#14285a'); g.drawImage(this.kopf(id, r === 1 && ich === gegner, r === 1), 2, 2, 24, 24, x + 4, 250, 48, 48); text(g, HELDEN[id].name, x + 28, 308, { an: 'm', farbe: '#ffffff' }); text(g, n, x + 28, 320, { an: 'm', farbe: f }); }
    text(g, 'VS', B / 2, 262, { an: 'm', gross: 3, farbe: ['#ff8566', '#e73b41', '#8b0d0d'], kontur: '#270d0c' });
  }
}
