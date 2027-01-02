// THE PIXEL CUP, Anzeige rund um den Kampf: Kampfanzeige (Lebensbalken, Runden, Fähigkeiten), Wahl der Arena, Ansagen; die Wahl der Kämpfer steht in auswahl.js.
// Die Leinwand hat 640×360 Pixel; die Welt (bild.js) liegt doppelt so groß darunter, alles hier in einfacher Größe.
import { text, breite, umbruch } from '../../shared/schrift.js';
import { rahmen, raster, balken } from '../../shared/kasten.js';
import { Bild } from './bild.js';
import { Figur } from './figur.js';
import { Kampf } from './kampf.js';
import { zerbrich } from './objekte.js';
import { zerfalle } from './skelette.js';
import { HELDEN, KOEPFE, TASTEN } from './helden.js';
import { vollerName } from './recolor.js';
import { ARENEN } from './arenen.js';
import { STUFEN } from './stufen.js';
import { STUFENFARBEN } from './auswahl.js';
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
    else if (id === 'sett') {      // W, A, S: das Skelett selbst; D: der Arm
      const G = M.gruft, sk = (n, r, k, x, y) => { const e = G.gross(n, r, k, 1); g.drawImage(e.c, x - e.x, y - e.y); };
      ({ w: () => { sk('archer-w', 0, 1, 15, 33); }, a: () => { sk('knight-d', 7, 2, 11, 36); }, s: () => sk('bard-idle', 0, 20, 16, 32), d: () => { const f = new Figur(id, this.fb[id], 7, 33, 0); f.look = look; f.starte('d'); f.ereignisse = []; f._teil(1); f.bild = f.a; f.imTeil = 1; f.hoehe = f.z = 0; f.arm = { weit: 13 }; M.figur(f); } })[t]();
    }
    else if (id === 'ida') { const L = M.lohe; ({
      w: () => { L.ball(g, 21, 20, 7, .5, 3, 1.1); for (const [x, y, t] of [[4, 29, 1], [10, 23, 1.3], [5, 17, 1.6]]) L.boden(g, { x, y: y + 2, r: 3, t, leben: 9, phase: x }); }, a: () => { fig('a', 'aktiv', 2, 17, 30); for (const [x, y] of [[6, 9], [28, 9], [6, 29], [28, 29]]) L.ball(g, x, y, 2, .4, x, .6); },
      s: () => { for (const [, mal] of L.lawine(g, { x: 17, y: 30, u: [0, 1], t: 1.1, leben: 9, breit: 13, tief: 7, glut: .25 })) mal(); }, d: () => { fig('d', 'aktiv', 0, 11, 32); L.ball(g, 27, 19, 3, .4, 5, .8); } })[t](); }
    else ({ w: () => fx('kreuz', 2, 17, 17), a: () => { g.drawImage(this.b['fx-explosion-gross'].bild, 3 * this.b['fx-explosion-gross'].m.frameWidth + this.b['fx-explosion-gross'].m.anker[0] - 17, this.b['fx-explosion-gross'].m.anker[1] - 30, 34, 34, 0, 0, 34, 34); fig('los', 'schlag', 2, 17, 33); }, s: () => { fx('kreuz', 2, 8, 23); fx('kreuz', 2, 27, 23); fx('kreuz', 2, 17, 10); }, d: () => { fx('faustknall', 1, 27, 18); fig('d', 'schlag', 0, 11, 32); } })[t]();
    return this.lager[k] = c;
  }
  pokal(x, y, an = true) {      // Rundensieg: kleiner Pokal, 9×9
    const g = this.g, M = ['.hgggggo.', 'ghgggggoo', 'g.hgggo.o', '.ghgggoo.', '..hgggo..', '...hgo...', '....g....', '...ggo...', '..ggggo..'], F = an ? { h: '#fff196', g: '#fad54a', o: '#be680e' } : { h: '#3e3e51', g: '#291f3d', o: '#1a1a2e' };
    M.forEach((z, j) => [...z].forEach((c, i) => { if (c === '.') return; g.fillStyle = '#08060c'; g.fillRect(x + i - 1, y + j - 1, 3, 3); })); M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } }));
  }

  // ── Kampfanzeige ──
  anzeige(duell, dt, A) {
    const g = this.g, k = duell.k; for (const [y, h, n] of [[0, 52, 11], [52, 6, 8], [58, 5, 5], [63, 4, 2]]) { g.fillStyle = raster(g, '#08060c', n); g.fillRect(0, y, B, h); }
    k.figuren.forEach((f, i) => {
      const rechts = i === 1, x = rechts ? B - 12 - 62 : 12, farbe = rechts ? CPU : SPIELER, an = f.lp / f.lpMax; this.spur[i] = this.spur[i] < an ? an : Math.max(an, this.spur[i] - dt * .5);
      rahmen(g, x, 10, 62, 62, farbe); g.drawImage(this.portraet(f.look), x + 3, 13, 56, 56);
      const w = 200, bx = rechts ? x - 8 - w : x + 70; if (rechts) { g.save(); g.translate(2 * bx + w, 0); g.scale(-1, 1); } balken(g, bx, 26, w, 12, an, this.spur[i], GRUEN); if (rechts) g.restore();
      text(g, vollerName(f.id, f.look), bx + w / 2, 13, { an: 'm', farbe: '#ffffff' }); this.hp(f.lp, bx + w / 2, 43, 2); text(g, A.platzName(i), rechts ? bx : bx + w, 44, { an: rechts ? 'l' : 'r', farbe });
      for (let s = 0; s < 2; s++) this.pokal(rechts ? bx + w - 11 - s * 16 : bx + 2 + s * 16, 45, duell.siege[i] > s);
    });
    text(g, 'Round', B / 2, 14, { an: 'm', farbe: MATT }); text(g, String(duell.runde), B / 2, 26, { an: 'm', gross: 3, farbe: GOLD });
    if (duell.mensch) this.leiste(duell.ich);
  }
  /** HP wie in Pixel Parties: das Herz der Karten und die Zahl in Grün, zusammen mittig um x. */
  hp(n, x, y, z = 1) { const g = this.g, t = String(n), b = breite(t, z) + 11 * z, l = Math.round(x - b / 2); g.drawImage(this.bilder.hp, l, y - z, 9 * z, 8 * z); text(g, t, l + 11 * z, y, { farbe: GRUEN_TEXT, kontur: '#000000', gross: z }); }
  /** So viel Knochenstaub hat Sett gerade bei sich: ein kleiner Schädel mit Zahl, rechts neben den HP. */
  pulver(n, x, y) { const g = this.g, M = ['.kkkkkk.', 'khhhhhsk', 'khhhhhsk', 'khkkhkkk', 'khkkhkkk', 'khhkhssk', '.khhhsk.', '.kskssk.', '..kkkk..'], F = { k: '#08060c', h: '#fff8e8', s: '#c5b7a0' }; M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(Math.round(x) + 24 + i, Math.round(y) - 12 + j, 1, 1); } })); text(g, 'x' + n, x + 34, y - 10, { farbe: ['#fff8e8', '#c5b7a0'], kontur: '#08060c' }); }
  /** Magisch (Stern) oder physisch (Faust): steht an jeder Fähigkeit, denn wer stumm ist, kann nichts Magisches. 9×9. */
  artzeichen(art, x, y) { const g = this.g, M = art === 'magisch' ? ['....k....', '...khk...', '...khk...', '.kkhhmkk.', 'khhhmmmdk', '.kkmmdkk.', '...kmk...', '...kdk...', '....k....'] : ['..kkkkk..', '.khkhkhk.', 'khmhmhmdk', 'khmmmmmdk', 'kkkkmmmdk', 'khmmkmmdk', '.kmmmmdk.', '..kmmdk..', '..kkkkk..'], F = art === 'magisch' ? { k: '#170b28', h: '#d9c0ec', m: '#a159e9', d: '#58238c' } : { k: '#311402', h: '#f7e0b5', m: '#f4ae64', d: '#aa5300' }; M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } })); }
  /** Schild über einer Figur: Name mittig, darunter die HP. (x, y) = Mitte über dem Kopf. */
  schild(name, n, x, y, farbe = '#ffffff') { text(this.g, name, x, y - 21, { an: 'm', farbe, kontur: '#08060c' }); this.hp(n, x, y - 10); }
  /** Die vier Fähigkeiten des Spielers. Sie sind immer bereit; nur solange gerade eine läuft, sind die anderen abgedunkelt. */
  leiste(f) {
    const g = this.g, S = 42, y = H - S - 12, x0 = Math.round(B / 2 - (4 * S + 3 * 6) / 2), frei = f.bereit;
    TASTEN.forEach((t, i) => {
      const x = x0 + i * (S + 6), art = HELDEN[f.id].faehig[t].art, gesperrt = f.stumm > 0 && art === 'magisch', jetzt = f.aktiv && f.taste === t, hell = (frei || jetzt) && !gesperrt; rahmen(g, x, y, S, S, jetzt ? '#ffffff' : hell ? '#fad54a' : '#4e3f2e'); g.drawImage(this.symbol(f.id, t, f.look), x + 4, y + 4); if (!hell) { g.fillStyle = raster(g, '#08060c', 9); g.fillRect(x + 4, y + 4, 34, 34); }
      g.fillStyle = '#08060c'; g.fillRect(x - 3, y - 5, 15, 13); g.fillStyle = hell ? '#fad54a' : '#6b4a2a'; g.fillRect(x - 2, y - 4, 13, 11); g.fillStyle = raster(g, hell ? '#be680e' : '#3a2412', 8); g.fillRect(x - 2, y + 4, 13, 3); text(g, t.toUpperCase(), x + 4.5, y - 2, { an: 'm', farbe: '#270d0c', kontur: null });
      this.artzeichen(art, x + S - 9, y + S - 9); if (gesperrt) for (const [farbe, b] of [['#08060c', 2], ['#e73b41', 1]]) { g.fillStyle = farbe; for (let j = 0; j < 22; j++) for (const s of [j, 21 - j]) g.fillRect(x + 10 + s - b + 1, y + 10 + j, b * 2, 1); }      // stumm: durchgestrichen
    });
  }
  /** Große Ansage in der Mitte; k = 0..1 wie weit sie schon da ist. */
  ansage(t, y, gross, farben = GOLD, k = 1) { while (gross > 2 && breite(t, gross) > B - 16) gross--; const g = this.g, h = 12 * gross + 10; g.fillStyle = raster(g, '#08060c', 9 * k); g.fillRect(0, y - 2 * gross - 2, B, h); g.fillStyle = farben[1]; g.fillRect(0, y - 2 * gross - 3, Math.round(B * k), 1); g.fillRect(B - Math.round(B * k), y - 2 * gross - 2 + h, Math.round(B * k), 1); text(g, t, B / 2, y, { an: 'm', gross, farbe: farben, kontur: '#270d0c' }); }

  // ── Auswahl ──
  grund(t, unter) {
    const g = this.g; if (!this.lager.grund) { const c = this.lager.grund = flaeche(B, H), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(this.bilder.titel, 0, 0, 320, 180, 0, 0, B, H); q.fillStyle = raster(q, '#08060c', 11); q.fillRect(0, 0, B, H); q.fillStyle = raster(q, '#14285a', 5); q.fillRect(0, 0, B, H); }
    g.drawImage(this.lager.grund, 0, 0); if (t) text(g, t, B / 2, 16, { an: 'm', gross: 3, farbe: GOLD, kontur: '#270d0c' }); if (unter) text(g, unter, B / 2, 344, { an: 'm', farbe: MATT });
  }
  /** Vorführung: der gewählte Kämpfer und gegnerseits der, gegen den er antritt (`Aufstellung.gegenueber`, mit dessen Aussehen); er bekommt alles ab, niemand verliert Lebenspunkte. W A S D zeigen je eine Fähigkeit (`zeige`). */
  _probe(id, look, dt, gegner) {
    const g2 = gegner || { id: KOEPFE.find(q => q !== id) || id }, k = look + '|' + (g2.look || g2.id);
    if (!this.probe || this.probe.k !== k) {
      const kampf = new Kampf(this.fb, { rand: [134, 104, 274, 186] }), c = flaeche(150, 108); kampf.ewig = kampf.vorschau = true; this.probe = { k, kampf, f: kampf.dazu(id, 200, 156, 2, look), ziel: kampf.dazu(g2.id, 232, 156, 4, g2.look), wunsch: null, taste: null, fern: 0, rest: 0, c, m: new Bild(c.getContext('2d'), this.b) };
    }
    const p = this.probe, { f, ziel, kampf } = p, geh = (a, x, y) => { const dx = x - a.x, dy = (y - a.y) / .8; if (Math.hypot(dx, dy) > 5 || (a.anim !== 'idle' && Math.hypot(dx, dy) > 2)) a.gehe(dx, dy); else a.gehe(0, 0); };
    if (p.wunsch && f.bereit) {
      const t = p.wunsch; p.wunsch = null; if (Math.abs(f.y - 156) < 8 && f.x < ziel.x) { f.y += (156 - f.y) * .5; } if (id === 'ida') f.hitze = p.hitze = ((p.zahl = (p.zahl || 0) + 1) % 3 + 2) % 3 / 2; if (kampf.faehigkeit(f, t, id === 'monia' && t === 'a' ? 2 : id === 'ida' && t === 'a' ? 2 : 0)) { p.taste = t; p.fern = id === 'bartas' && t === 's' ? 70 : id === 'beato' && t === 'w' ? 46 : id === 'karian' ? { w: 66, a: 74, s: 30, d: 48 }[t] : id === 'ida' ? { w: 50, a: 46, s: 62, d: 0 }[t] : id === 'sett' ? { w: 62, a: 50, s: 56, d: 12 }[t] : 0; p.steht = 0; p.halte = id === 'beato' && t === 's' ? 2.6 : 0; }      // das Dreierkreuz liegt weiter draußen: der Partner läuft hinein
    }
    f.gedrueckt = p.halte > 0 ? 's' : null; if (p.halte > 0) { p.halte -= dt; if (f.anim === 'falter') { const w = kampf.zeit * 2.6; geh(f, 212 + Math.cos(w) * 30, 154 + Math.sin(w) * 17); } }      // S „gedrückt halten“: eine Runde als Schmetterling
    if (id === 'ida') f.hitze = p.hitze = p.hitze || 0;      // in der Vorführung wird sie mit jeder Fähigkeit heißer: kalt, halb, glühend
    if (id === 'karian') { p.steht += dt; if (kampf.stacheln.length && p.steht > 1) p.fern = Math.floor(p.steht / .9) % 2 ? 26 : 74; if (p.steht > 3.4) kampf.dinge.forEach(d => zerbrich(kampf, d)); }      // der Partner läuft durch die Stacheln; der Fels verschwindet wieder
    if (id === 'sett') { p.steht += dt; for (const d of kampf.diener) { if (!(d.auftritt > 0) && !d.gezeigt) { d.gezeigt = true; d.ladung = .62; } if (d.id === 'bard') d.ladung = Math.min(1, d.ladung + dt * .2); if (d.uhr - (d.seitwann || (d.seitwann = d.uhr)) > 7.5) zerfalle(kampf, d); } }      // erst ein paar normale Angriffe, dann das Kunststück, dann zerfällt es, und er holt sich den Staub
    if (f.frei) { p.taste = kampf.kreuze.length || kampf.falter.length || kampf.dinge.length || kampf.stacheln.length || kampf.lawinen.length || kampf.flammen.length || kampf.diener.length || kampf.staub.length ? p.taste : null; const st = kampf.staub.find(s => s.t > 1.2); geh(f, st ? st.x : 200, st ? st.y : 156); if (f.anim === 'idle' && !p.taste) f.blick = 2; } if (!kampf.kreuze.length && !kampf.falter.length && !kampf.dinge.length && !kampf.stacheln.length && !kampf.lawinen.length && !kampf.flammen.length && !kampf.diener.length && f.frei) p.fern = 0;
    if (ziel.frei) { geh(ziel, 200 + (p.fern || 30), 156); if (ziel.anim === 'idle') ziel.blick = 4; }
    for (p.rest += dt; p.rest >= 1 / 60; p.rest -= 1 / 60) { kampf.schritt(1 / 60); kampf.falter = kampf.falter.filter(q => q.von !== ziel); }      // eine getroffene Beato verwandelt den Vorführenden nicht
    for (const [n, x] of kampf.klaenge.splice(0)) if (n !== 'schritt' && this.beiKlang) this.beiKlang(n, x);
    const g = p.c.getContext('2d'), r = kampf.ruckeln; g.setTransform(1, 0, 0, 1, -125 + (r > .5 ? Math.round(Math.sin(kampf.zeit * 90) * r * .3) : 0), -86); g.drawImage(this.bilder['arena-ring'], 0, 0); p.m.kampf(kampf); g.setTransform(1, 0, 0, 1, 0, 0);
    return p;
  }
  /** Eine Fähigkeit vorführen. */
  zeige(t) { if (this.probe) this.probe.wunsch = t; }
  /** Kleines Schloss (9×10) für ein Aussehen, das man noch nicht besitzt. */
  schloss(x, y) { const g = this.g, M = ['..kkkkk..', '.kshhsk..', '.ksk.ksk.', '.ksk.ksk.', 'kkkkkkkkk', 'khggggook', 'kggkkgook', 'kggkkgook', 'kgggoooek', 'kkkkkkkkk'], F = { k: '#08060c', s: '#929292', h: '#e5f5fa', g: '#fad54a', o: '#f9ac20', e: '#be680e' }; M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } })); }
  arena(nr, A, zeit) {
    const g = this.g, K = Object.keys(ARENEN), W = 190, F = A.platzFarben(); this.grund('Choose your arena', 'Arrows / Mouse: switch      Enter / Click: fight!      Esc: back'); this.knoepfe = [];
    K.forEach((k, i) => { const a = ARENEN[k], x = 20 + i * 205, y = 56, an = i === nr; rahmen(g, x, y, W, 126, an ? (Math.floor(zeit * 4) % 2 ? '#ffffff' : '#fad54a') : MATT); g.drawImage(this.bilder[a.bild + '-klein'], x + 4, y + 4); if (!an) { g.fillStyle = raster(g, '#08060c', 7); g.fillRect(x + 4, y + 4, 182, 118); } text(g, a.name, x + W / 2, y + 136, { an: 'm', farbe: an ? '#ffffff' : MATT }); this.knoepfe.push([x, y, W, 126]); });
    text(g, ARENEN[K[nr]].text, B / 2, 214, { an: 'm', farbe: HELL });
    const T = A.teams ? [...new Set(A.plaetze.slice(0, A.n).map(p => p.team))].map(t => A.plaetze.slice(0, A.n).map((p, i) => i).filter(i => A.plaetze[i].team === t)) : Array.from({ length: A.n }, (_, i) => [i]), L = 64, VS = T.length > 2 ? 62 : 90;      // Partner stehen nebeneinander, dazwischen VS
    let x = Math.round(B / 2 - (A.n * L + (T.length - 1) * VS) / 2); T.forEach((M, k) => {
      for (const i of M) { const id = A.held(i), m = x + L / 2; rahmen(g, m - 28, 256, 56, 56, F[i], '#14285a'); if (id) g.drawImage(this.portraet(A.look(i)), 2, 1, 24, 24, m - 24, 260, 48, 48); else text(g, '?', m, 274, { an: 'm', gross: 3, farbe: GOLD, kontur: '#270d0c' }); text(g, id ? HELDEN[id].name : 'Random', m, 244, { an: 'm', farbe: '#ffffff' }); text(g, A.platzName(i), m, 317, { an: 'm', farbe: F[i] }); if (A.cpu(i)) text(g, STUFEN[A.plaetze[i].stufe].name, m, 328, { an: 'm', farbe: STUFENFARBEN[A.plaetze[i].stufe][0] }); x += L; }
      if (k + 1 < T.length) { text(g, 'VS', x + VS / 2, T.length > 2 ? 277 : 272, { an: 'm', gross: T.length > 2 ? 2 : 3, farbe: ['#ff8566', '#e73b41', '#8b0d0d'], kontur: '#270d0c' }); x += VS; }
    });
  }
}
