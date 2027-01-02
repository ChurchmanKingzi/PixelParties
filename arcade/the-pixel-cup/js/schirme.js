// THE PIXEL CUP, Anzeige rund um den Kampf: Kampfanzeige (Lebensbalken, Runden, Fähigkeiten), Auswahl von Kämpfer und Arena, Ansagen.
// Die Leinwand hat 640×360 Pixel; die Welt (bild.js) liegt doppelt so groß darunter, alles hier in einfacher Größe.
import { text, breite, umbruch } from '../../shared/schrift.js';
import { rahmen, raster, balken } from '../../shared/kasten.js';
import { Bild } from './bild.js';
import { Figur, ART } from './figur.js';
import { Kampf } from './kampf.js';
import { zerbrich } from './objekte.js';
import { HELDEN, KOEPFE, TASTEN, GEWICHT_TEXT, lookName } from './helden.js';
import { ARENEN } from './arenen.js';
export const B = 640, H = 360, SPIELER = '#1ca9fd', CPU = '#e73b41';
const GOLD = ['#fff196', '#fad54a', '#f9ac20', '#ee6428'], HELL = '#f7e0b5', MATT = '#a89370';
const flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const GRUEN = ['#3ddc57', '#20ac37', '#167927'], GRUEN_TEXT = ['#75f091', '#3ddc57', '#20ac37'];      // HP sind in Pixel Parties grün

export class Schirme {
  /** blaetter: Name → {bild, m}; figurblaetter: Held → Bewegung → m; bilder: Name → Bild. */
  constructor(g, blaetter, figurblaetter, bilder) { Object.assign(this, { g, b: blaetter, fb: figurblaetter, bilder, lager: {}, spur: [1, 1], knoepfe: [], probe: null }); }

  // ── kleine Bilder aus den Blättern ──
  /** Porträt (28×28): das Kartenbild des Kämpfers bzw. seines Skins, auf die Figur gezoomt (tools/portraets.py). */
  portraet(look) { return this.bilder['portraet-' + look]; }
  /** Symbol einer Fähigkeit (34×34): die Bewegung selbst bzw. ihr Effekt. */
  symbol(id, t, look = id) {
    const k = ['symbol', look, t].join(); if (this.lager[k]) return this.lager[k];
    const c = flaeche(34, 34), g = c.getContext('2d'), M = new Bild(g, this.b), fx = (n, i, x, y) => { const q = this.b['fx-' + n]; M.zelle(q, 0, i, x - q.m.anker[0], y - q.m.anker[1]); };
    g.fillStyle = '#14285a'; g.fillRect(0, 0, 34, 34); g.fillStyle = raster(g, '#2b457e', 8); g.fillRect(0, 0, 34, 14); g.fillStyle = raster(g, '#08060c', 7); g.fillRect(0, 22, 34, 12);
    const fig = (anim, teil, blick, x, y) => { const f = new Figur(id, this.fb[id], x, y, blick); f.look = look; f.uhr = .3; f.starte(anim, 9); f.ereignisse = []; const [a] = f.blatt.teile[teil] || [f.blatt.marken.schlag]; f.bild = a; f.teil = 'schleife'; f.hoehe = 0; f.z = 0; M.figur(f); };
    if (id === 'monia') ({ w: () => { const q = this.b['fx-stern']; M.zelle(q, 0, 2, 7, 7); }, a: () => fig('a', 'sturz', 2, 17, 32), s: () => fig('s', 'schleife', 0, 21, 31), d: () => fig('d', 'schlag', 0, 13, 32) })[t]();
    else if (id === 'beato') ({
      w: () => { const q = this.b['fx-falter']; for (const [r, i, x, y] of [[2, 0, 5, 4], [0, 0, 17, 3], [2, 1, 24, 11], [1, 0, 11, 13], [3, 0, 20, 20], [0, 1, 4, 22], [2, 0, 13, 24]]) M.zelle(q, r, i, x, y); },
      a: () => { const q = this.b['fx-boe']; g.drawImage(q.bild, 30, 8, 22, 40, 13, -3, 22, 40); fig('a', 'aktiv', 0, 11, 33); }, s: () => { const q = this.b['beato-falter']; M.zelle(q, 2, 0, -15, -16); }, d: () => { fx('faustknall', 1, 27, 18); fig('d', 'aktiv', 0, 13, 32); } })[t]();
    else if (id === 'karian') ({
      w: () => M.zelle(this.b['fx-fels'], 0, 5, -5, -3), a: () => { for (const [v, x, y] of [[0, 17, 15], [1, 8, 20], [2, 26, 20], [0, 4, 30], [2, 14, 29], [1, 22, 30], [0, 31, 31]]) M.zelle(this.b['fx-stachel'], v, 3, x - 6, y - 14); },
      s: () => { M.schweif({ winkel: 5.9, x: 17, y: 27, imTeil: 9, klein: true }); fig('d', 'aktiv', 0, 12, 32); }, d: () => fig('d', 'aktiv', 1, 8, 27) })[t]();
    else ({ w: () => fx('kreuz', 2, 17, 17), a: () => { g.drawImage(this.b['fx-explosion-gross'].bild, 3 * this.b['fx-explosion-gross'].m.frameWidth + this.b['fx-explosion-gross'].m.anker[0] - 17, this.b['fx-explosion-gross'].m.anker[1] - 30, 34, 34, 0, 0, 34, 34); fig('los', 'schlag', 2, 17, 33); }, s: () => { fx('kreuz', 2, 8, 23); fx('kreuz', 2, 27, 23); fx('kreuz', 2, 17, 10); }, d: () => { fx('faustknall', 1, 27, 18); fig('d', 'schlag', 0, 11, 32); } })[t]();
    return this.lager[k] = c;
  }
  pokal(x, y, an = true) {      // Rundensieg: kleiner Pokal, 9×9
    const g = this.g, M = ['.hgggggo.', 'ghgggggoo', 'g.hgggo.o', '.ghgggoo.', '..hgggo..', '...hgo...', '....g....', '...ggo...', '..ggggo..'], F = an ? { h: '#fff196', g: '#fad54a', o: '#be680e' } : { h: '#3e3e51', g: '#291f3d', o: '#1a1a2e' };
    M.forEach((z, j) => [...z].forEach((c, i) => { if (c === '.') return; g.fillStyle = '#08060c'; g.fillRect(x + i - 1, y + j - 1, 3, 3); })); M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } }));
  }

  // ── Kampfanzeige ──
  anzeige(duell, dt) {
    const g = this.g, k = duell.k; for (const [y, h, n] of [[0, 52, 11], [52, 6, 8], [58, 5, 5], [63, 4, 2]]) { g.fillStyle = raster(g, '#08060c', n); g.fillRect(0, y, B, h); }
    k.figuren.forEach((f, i) => {
      const rechts = i === 1, x = rechts ? B - 12 - 62 : 12, farbe = rechts ? CPU : SPIELER, an = f.lp / f.lpMax; this.spur[i] = this.spur[i] < an ? an : Math.max(an, this.spur[i] - dt * .5);
      rahmen(g, x, 10, 62, 62, farbe); g.drawImage(this.portraet(f.look), x + 3, 13, 56, 56);
      const w = 200, bx = rechts ? x - 8 - w : x + 70; if (rechts) { g.save(); g.translate(2 * bx + w, 0); g.scale(-1, 1); } balken(g, bx, 26, w, 12, an, this.spur[i], GRUEN); if (rechts) g.restore();
      text(g, lookName(f.id, f.look), bx + w / 2, 13, { an: 'm', farbe: '#ffffff' }); this.hp(f.lp, bx + w / 2, 43, 2); text(g, rechts ? 'CPU' : 'You', rechts ? bx : bx + w, 44, { an: rechts ? 'l' : 'r', farbe });
      for (let s = 0; s < 2; s++) this.pokal(rechts ? bx + w - 11 - s * 16 : bx + 2 + s * 16, 45, duell.siege[i] > s);
    });
    text(g, 'Round', B / 2, 14, { an: 'm', farbe: MATT }); text(g, String(duell.runde), B / 2, 26, { an: 'm', gross: 3, farbe: GOLD });
    this.leiste(duell.ich);
  }
  /** HP wie in Pixel Parties: das Herz der Karten und die Zahl in Grün, zusammen mittig um x. */
  hp(n, x, y, z = 1) { const g = this.g, t = String(n), b = breite(t, z) + 11 * z, l = Math.round(x - b / 2); g.drawImage(this.bilder.hp, l, y - z, 9 * z, 8 * z); text(g, t, l + 11 * z, y, { farbe: GRUEN_TEXT, kontur: '#000000', gross: z }); }
  /** Schild über einer Figur: Name mittig, darunter die HP. (x, y) = Mitte über dem Kopf. */
  schild(name, n, x, y, farbe = '#ffffff') { text(this.g, name, x, y - 21, { an: 'm', farbe, kontur: '#08060c' }); this.hp(n, x, y - 10); }
  /** Die vier Fähigkeiten des Spielers. Sie sind immer bereit; nur solange gerade eine läuft, sind die anderen abgedunkelt. */
  leiste(f) {
    const g = this.g, S = 42, y = H - S - 12, x0 = Math.round(B / 2 - (4 * S + 3 * 6) / 2), frei = f.bereit;
    TASTEN.forEach((t, i) => {
      const x = x0 + i * (S + 6), jetzt = f.aktiv && f.taste === t, hell = frei || jetzt; rahmen(g, x, y, S, S, jetzt ? '#ffffff' : hell ? '#fad54a' : '#4e3f2e'); g.drawImage(this.symbol(f.id, t, f.look), x + 4, y + 4); if (!hell) { g.fillStyle = raster(g, '#08060c', 9); g.fillRect(x + 4, y + 4, 34, 34); }
      g.fillStyle = '#08060c'; g.fillRect(x - 3, y - 5, 15, 13); g.fillStyle = hell ? '#fad54a' : '#6b4a2a'; g.fillRect(x - 2, y - 4, 13, 11); g.fillStyle = raster(g, hell ? '#be680e' : '#3a2412', 8); g.fillRect(x - 2, y + 4, 13, 3); text(g, t.toUpperCase(), x + 4.5, y - 2, { an: 'm', farbe: '#270d0c', kontur: null });
    });
  }
  /** Große Ansage in der Mitte; k = 0..1 wie weit sie schon da ist. */
  ansage(t, y, gross, farben = GOLD, k = 1) { const g = this.g, h = 12 * gross + 10; g.fillStyle = raster(g, '#08060c', 9 * k); g.fillRect(0, y - 2 * gross - 2, B, h); g.fillStyle = farben[1]; g.fillRect(0, y - 2 * gross - 3, Math.round(B * k), 1); g.fillRect(B - Math.round(B * k), y - 2 * gross - 2 + h, Math.round(B * k), 1); text(g, t, B / 2, y, { an: 'm', gross, farbe: farben, kontur: '#270d0c' }); }

  // ── Auswahl ──
  grund(t, unter) {
    const g = this.g; if (!this.lager.grund) { const c = this.lager.grund = flaeche(B, H), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(this.bilder.titel, 0, 0, 320, 180, 0, 0, B, H); q.fillStyle = raster(q, '#08060c', 11); q.fillRect(0, 0, B, H); q.fillStyle = raster(q, '#14285a', 5); q.fillRect(0, 0, B, H); }
    g.drawImage(this.lager.grund, 0, 0); text(g, t, B / 2, 16, { an: 'm', gross: 3, farbe: GOLD, kontur: '#270d0c' }); if (unter) text(g, unter, B / 2, 344, { an: 'm', farbe: MATT });
  }
  /** Vorführung: der gewählte Kämpfer und ein Trainingspartner, der alles abbekommt (niemand verliert Lebenspunkte). W A S D zeigen je eine Fähigkeit (`zeige`). */
  _probe(id, look, dt) {
    const k = look;
    if (!this.probe || this.probe.k !== k) {
      const kampf = new Kampf(this.fb, { rand: [134, 104, 274, 186] }), c = flaeche(150, 108); kampf.ewig = true; this.probe = { k, kampf, f: kampf.dazu(id, 200, 156, 2, look), ziel: kampf.dazu(KOEPFE.find(q => q !== id) || id, 232, 156, 4), wunsch: null, taste: null, fern: 0, rest: 0, c, m: new Bild(c.getContext('2d'), this.b) };
    }
    const p = this.probe, { f, ziel, kampf } = p, geh = (a, x, y) => { const dx = x - a.x, dy = (y - a.y) / .8; if (Math.hypot(dx, dy) > 5 || (a.anim !== 'idle' && Math.hypot(dx, dy) > 2)) a.gehe(dx, dy); else a.gehe(0, 0); };
    if (p.wunsch && f.bereit) {
      const t = p.wunsch; p.wunsch = null; if (Math.abs(f.y - 156) < 8 && f.x < ziel.x) { f.y += (156 - f.y) * .5; } if (kampf.faehigkeit(f, t, id === 'monia' && t === 'a' ? 2 : 0)) { p.taste = t; p.fern = id === 'bartas' && t === 's' ? 70 : id === 'beato' && t === 'w' ? 46 : id === 'karian' ? { w: 66, a: 74, s: 30, d: 48 }[t] : 0; p.steht = 0; p.halte = id === 'beato' && t === 's' ? 2.6 : 0; }      // das Dreierkreuz liegt weiter draußen: der Partner läuft hinein
    }
    f.gedrueckt = p.halte > 0 ? 's' : null; if (p.halte > 0) { p.halte -= dt; if (f.anim === 'falter') { const w = kampf.zeit * 2.6; geh(f, 212 + Math.cos(w) * 30, 154 + Math.sin(w) * 17); } }      // S „gedrückt halten“: eine Runde als Schmetterling
    if (id === 'karian') { p.steht += dt; if (kampf.stacheln.length && p.steht > 1) p.fern = Math.floor(p.steht / .9) % 2 ? 26 : 74; if (p.steht > 3.4) kampf.dinge.forEach(d => zerbrich(kampf, d)); }      // der Partner läuft durch die Stacheln; der Fels verschwindet wieder
    if (f.frei) { p.taste = kampf.kreuze.length || kampf.falter.length || kampf.dinge.length || kampf.stacheln.length ? p.taste : null; geh(f, 200, 156); if (f.anim === 'idle' && !p.taste) f.blick = 2; } if (!kampf.kreuze.length && !kampf.falter.length && !kampf.dinge.length && !kampf.stacheln.length && f.frei) p.fern = 0;
    if (ziel.frei) { geh(ziel, 200 + (p.fern || 30), 156); if (ziel.anim === 'idle') ziel.blick = 4; } ziel.schutz = f.schutz = 0;
    for (p.rest += dt; p.rest >= 1 / 60; p.rest -= 1 / 60) kampf.schritt(1 / 60); for (const [n, x] of kampf.klaenge.splice(0)) if (n !== 'schritt' && this.beiKlang) this.beiKlang(n, x);
    const g = p.c.getContext('2d'), r = kampf.ruckeln; g.setTransform(1, 0, 0, 1, -125 + (r > .5 ? Math.round(Math.sin(kampf.zeit * 90) * r * .3) : 0), -86); g.drawImage(this.bilder['arena-ring'], 0, 0); p.m.kampf(kampf); g.setTransform(1, 0, 0, 1, 0, 0);
    return p;
  }
  /** Eine Fähigkeit vorführen. */
  zeige(t) { if (this.probe) this.probe.wunsch = t; }
  /** Kleines Schloss (9×10) für ein Aussehen, das man noch nicht besitzt. */
  schloss(x, y) { const g = this.g, M = ['..kkkkk..', '.kshhsk..', '.ksk.ksk.', '.ksk.ksk.', 'kkkkkkkkk', 'khggggook', 'kggkkgook', 'kggkkgook', 'kgggoooek', 'kkkkkkkkk'], F = { k: '#08060c', s: '#929292', h: '#e5f5fa', g: '#fad54a', o: '#f9ac20', e: '#be680e' }; M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } })); }
  /** wer: 0 = der Spieler wählt sich, 1 = er wählt den Gegner. aussehen: { id: Look } für beide Kämpfer; auswahl: [{ look, frei }] = was der gezeigte tragen kann; gewarnt = seit wann (Sekunden) er vergeblich auf ein
   *  gesperrtes gedrückt hat. */
  kaempfer(wer, nr, ichId, zeit, dt, aussehen, auswahl, gewarnt) {
    const g = this.g, id = KOEPFE[nr], h = HELDEN[id], look = aussehen[id], spiegel = wer === 1 && id === ichId, frei = auswahl.find(a => a.look === look).frei, p = this._probe(id, look, dt), farbe = wer ? CPU : SPIELER;
    this.grund(wer ? 'Choose your opponent' : 'Choose your fighter', 'Left / Right: fighter     Up / Down: skin     W A S D: show skill     Enter: choose     Esc: back');
    rahmen(g, 22, 48, 308, 224, farbe); g.drawImage(p.c, 26, 52, 300, 216);
    const [art, wie] = GEWICHT_TEXT[ART[id].gewicht]; const namen = umbruch(lookName(id, look), 148); namen.forEach((z, i) => text(g, z, 176, namen.length > 1 ? 54 + i * 17 : 62, { an: 'm', gross: 2, farbe: '#ffffff', kontur: '#08060c' })); this.hp(h.lp, 176, 90, 2);      // feste Höhe für alle: frei über dem höchsten Kopf (Monia schwebt); lange Namen brauchen zwei Zeilen
    text(g, art + ':', 34, 256, { farbe: '#fad54a' }); text(g, wie, 34 + breite(art + ':') + 5, 256, { farbe: '#ffffff' }); if (!frei) text(g, 'Locked! Unlock it in Pixel Parties first.', 34, 243, { farbe: gewarnt < 1 && Math.floor(gewarnt * 10) % 2 ? '#ffffff' : '#ff8566' }); else if (spiegel) text(g, 'Mirror match!', 34, 243, { farbe: '#fad54a' });
    this.lookfelder = []; if (auswahl.length > 1) auswahl.forEach((a, i) => { const x = 32, y = 96 + i * 42, an = a.look === look; rahmen(g, x, y, 34, 34, an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : farbe) : MATT, '#14285a'); g.drawImage(this.portraet(a.look), x + 3, y + 3); if (!a.frei) { g.fillStyle = raster(g, '#08060c', 5); g.fillRect(x + 3, y + 3, 28, 28); this.schloss(x + 21, y + 20); } this.lookfelder.push([x, y, 34, 34]); });
    rahmen(g, 340, 48, 278, 224, MATT);
    this.felder = []; TASTEN.forEach((t, i) => { this.felder.push([344, 53 + i * 42, 270, 41]); const q = h.faehig[t], y = 56 + i * 42, an = p.taste === t; if (an) { g.fillStyle = raster(g, farbe, 6); g.fillRect(344, y - 3, 270, 41); } g.fillStyle = '#08060c'; g.fillRect(348, y - 1, 36, 36); g.drawImage(this.symbol(id, t, look), 349, y); text(g, t.toUpperCase(), 392, y, { farbe: '#fad54a' }); text(g, q.name, 404, y, { farbe: '#ffffff' }); umbruch(q.text, 212).slice(0, 2).forEach((z, j) => text(g, z, 392, y + 12 + j * 11, { farbe: HELL })); });
    text(g, 'Passive:', 350, 230, { farbe: '#fad54a' }); text(g, h.passiv[0], 350 + breite('Passive: '), 230, { farbe: '#ffffff' }); umbruch(h.passiv[1], 250).slice(0, 2).forEach((z, j) => text(g, z, 350, 242 + j * 11, { farbe: HELL }));
    this.knoepfe = []; const n = 6, S = 52, x0 = B / 2 - (n * S + (n - 1) * 8) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (S + 8), y = 286, da = KOEPFE[i], an = i === nr; rahmen(g, x, y, S, S, !da ? '#291f3d' : an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : farbe) : MATT, da ? '#14285a' : '#12101f'); if (!da) { text(g, '?', x + S / 2, y + 16, { an: 'm', gross: 2, farbe: '#3e3e51' }); continue; }
      g.drawImage(this.portraet(aussehen[da]), 3, 1, 22, 22, x + 4, y + 4, 44, 44); this.knoepfe.push([x, y, S, S]); text(g, HELDEN[da].name, x + S / 2, y - 9, { an: 'm', farbe: an ? '#ffffff' : MATT }); if (wer === 1 && da === ichId) text(g, 'You', x + S / 2, y + S - 11, { an: 'm', farbe: SPIELER });
    }
  }
  arena(nr, ich, gegner, zeit, ichLook, gegnerLook) {
    const g = this.g, K = Object.keys(ARENEN), W = 190; this.grund('Choose your arena', 'Arrows / Mouse: switch      Enter / Click: fight!      Esc: back'); this.knoepfe = [];
    K.forEach((k, i) => { const a = ARENEN[k], x = 20 + i * 205, y = 56, an = i === nr; rahmen(g, x, y, W, 126, an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : '#fad54a') : MATT); g.drawImage(this.bilder[a.bild + '-klein'], x + 4, y + 4); if (!an) { g.fillStyle = raster(g, '#08060c', 7); g.fillRect(x + 4, y + 4, 182, 118); } text(g, a.name, x + W / 2, y + 136, { an: 'm', farbe: an ? '#ffffff' : MATT }); this.knoepfe.push([x, y, W, 126]); });
    text(g, ARENEN[K[nr]].text, B / 2, 214, { an: 'm', farbe: HELL });
    for (const [id, look, x, r, f, n] of [[ich, ichLook, B / 2 - 150, 0, SPIELER, 'You'], [gegner, gegnerLook, B / 2 + 94, 1, CPU, 'CPU']]) { rahmen(g, x, 256, 56, 56, f, '#14285a'); g.drawImage(this.portraet(look), 2, 1, 24, 24, x + 4, 260, 48, 48); text(g, HELDEN[id].name, x + 28, 244, { an: 'm', farbe: '#ffffff' }); text(g, n, x + 28, 318, { an: 'm', farbe: f }); }
    text(g, 'VS', B / 2, 272, { an: 'm', gross: 3, farbe: ['#ff8566', '#e73b41', '#8b0d0d'], kontur: '#270d0c' });
  }
}
