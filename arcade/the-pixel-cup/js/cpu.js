// THE PIXEL CUP, Kern: der Computergegner. Er spielt mit menschlicher Wahrnehmung (Spielgestalter 1.1.2027: er schlug im Nahkampf schneller zu, als ein Mensch kann):
// Er sieht den Feind so, wie er vor `reaktion` Sekunden war (`bild`), zielt also auch dorthin, wartet im Nahkampf noch einen zufälligen Moment (`zoegern`) und braucht nach
// einem Treffer kurz, um sich zu fangen. Er drückt dieselben Tasten und hat dieselben Startup- und End-Lags. Reihenfolge: ausweichen → stören, wenn Bartas auflädt → angreifen, wenn etwas treffen würde → sich in eine gute Lage bringen.
// WEN er angreift und wie mutig er ist (Profil, Aggro), steht in ziele.js, wie GUT er spielt (Easy, Medium, Hard), in stufen.js; hier geht es nur darum, WIE. Ausgewichen wird vor allen Gegnern, nicht nur vor dem Ziel.
import { ACHT, richtung } from './figur.js';
import { abstand, KNALL, GROSSER_KNALL } from './kampf.js';
import { innen, mitteVon } from './arenen.js';
import { aufStacheln, deckung, dingBei, trittauf } from './objekte.js';
import { HIEB, WIRBEL } from './karian.js';
import { glut, werte, inFlammen, lageZu } from './ida.js';
import { GRIFF, SICHT, magisch, skeletteVon } from './sett.js';
import { PROFILE, waehleZiel } from './ziele.js';
import { STUFEN } from './stufen.js';
/** Womit man einen Fels aus dem Weg räumt: [Taste, Reichweite]. */
const RAEUMEN = { monia: ['d', 34], bartas: ['d', 38], beato: ['d', 34], karian: ['d', 62], ida: ['d', 32], sett: ['d', 54] };
const heikel = (k, x, y, ich) => aufStacheln(k, x, y, undefined, ich);

const VORAUS = [.3, 1.1, .7];      // Treibjagd: So viele Sekunden voraus zielt der nächste, der zweite, der dritte Jäger

export class Cpu {
  /** zufall: 0..1 wie Math.random (Tests nehmen einen festen). profil: Name aus PROFILE (ziele.js), stufe: aus STUFEN (stufen.js). */
  constructor(kampf, ich, { stufe = 'hard', reaktion = STUFEN[stufe].reaktion, pause = .35, zufall = Math.random, profil = 'ausgeglichen' } = {}) { const P = PROFILE[profil], S = STUFEN[stufe]; Object.assign(this, { k: kampf, ich, reaktion, P, S, irrtum: new Map(), pause: pause * P.pause * S.pause, zufall, gegner: null, zielUhr: 0, ruhe: .5 + zufall() * .5, denk: 0, seite: zufall() < .5 ? 1 : -1, ziel: null, mut: 1, gesehen: new WeakMap(), zeit: 0, spuren: new Map(), nah: 0, zoegern: .3 }); }
  /** So hat er sein Ziel vor Augen: Ort und Tun von eben, nicht von jetzt. Er behält alle Gegner im Blick, darum sieht er auch ein neues Ziel gleich richtig. */
  merke(ziel, dt) { this.zeit += dt; let sicht = null; for (const f of this.k.andere(this.ich)) { const s = this._merke(f); if (f === ziel) sicht = s; } return sicht; }
  _merke(f) {
    let spur = this.spuren.get(f); if (!spur) this.spuren.set(f, spur = []); if (spur.length && !this.sieht(f)) return spur[spur.length - 1];      // geblendet: Er weiß nur noch, wo der Feind zuletzt war
    spur.push({ zeit: this.zeit, id: f.id, x: f.x, y: f.y, vx: f.frei ? f.vx : 0, vy: f.frei ? f.vy : 0, anim: f.anim, seit: f.seit, hilflos: f.hilflos, aktiv: f.aktiv, schutz: f.schutz, lp: f.lp, vorbei: f.zugeschlagen, katze: f.katze, art: f.art, fliegt: f.fliegt, teil: f.teil, panzer: f.panzer, glut: glut(f), blick: f.blick, herr: f.herr, segen: f.segen });
    while (spur.length > 1 && spur[1].zeit <= this.zeit - this.reaktion) spur.shift(); return spur[0];
  }
  /** Blind (Setts Knochenstaub) nimmt er nur wahr, was ganz nah ist. */
  sieht(o) { return !(this.ich.blind > 0) || abstand(this.ich, o.x, o.y) < SICHT; }
  /** Setts Skelette stehen im Weg, und der Bard macht alle anderen zäh: Wer ihm näher ist als der Feind selbst, auf den geht er erst los. */
  stoerer(ziel) { const { ich } = this, D = this.k.diener.filter(d => d.team !== ich.team && !d.weg && !(d.segen > 0)); if (!D.length || this.zufall() < (ich.id === 'karian' || ich.id === 'bartas' ? .25 : .75)) return null; const weit = ziel ? abstand(ich, ziel.x, ziel.y) : 1e9; let best = null, n = 1e9; for (const d of D) { const a = abstand(ich, d.x, d.y), w = a + d.lp * .8 - (d.id === 'bard' ? 30 : 0); if (a < (d.id === 'bard' ? 60 : 34) && a < weit - 8 && w < n) { n = w; best = d; } } return best; }
  /** Sein Ziel. Er überdenkt es alle halbe bis ganze Sekunde, mitten in einem gelungenen Angriff aber nicht. */
  get feind() { const g = this.gegner, D = this.k.diener.length > 0; if (g && g.anim !== 'ko' && !g.weg && (this.zielUhr > (D && this.zielUhr > 1 ? 1e9 : 0) || this.ich.traf !== null)) return g; const L = this.k.gegner(this.ich); let n = L.length < 2 ? L[0] || null : waehleZiel(this); this.zielUhr = L.length < 2 && !D ? 9 : .5 + this.zufall() * .5; if (D) n = this.stoerer(n) || n; if (n !== g) { this.nah = 0; this.rekord = 1e9; this.stockt = 0; } return this.ich.zielt = this.gegner = n; }
  /** Lage des Ziels zur Schusslinie in Richtung r: [Strecke entlang, Abstand quer dazu]. */
  linie(r, x, y, von = this.ich) { const [dx, dy] = ACHT[r], vx = dx, vy = dy * .8, l = Math.hypot(vx, vy), a = x - von.x, b = y - von.y; return [(a * vx + b * vy) / l, Math.abs(a * vy - b * vx) / l]; }
  besteRichtung(x, y) { let b = 0, q = 1e9; for (let r = 0; r < 8; r++) { const [l, s] = this.linie(r, x, y); if (l > 0 && s < q) { q = s; b = r; } } return [b, q]; }
  geahnt(ding, p) { if (!this.gesehen.has(ding)) this.gesehen.set(ding, this.zufall() < p * this.S.acht); return this.gesehen.get(ding); }      // bemerkt er es überhaupt?
  /** Für wie groß hält er den Gefahrenbereich r? Je Bombe bzw. je Anlauf einer Figur (seit beginnt von vorn) verschätzt er sich neu. */
  weite(ding, r, seit = 0) { const R = this.S.radius; if (!R) return r; let i = this.irrtum.get(ding); if (!i || seit < i.seit) { if (this.irrtum.size > 40) this.irrtum.clear(); this.irrtum.set(ding, i = { mal: R[0] + this.zufall() * (R[1] - R[0]) }); } i.seit = seit; return r * i.mal; }
  /** Jagt er den? Dann rechnet er mit dessen Fallen: Wer nur davonläuft und Bomben hinter sich legt, käme sonst zu gut weg (gruppe.mjs, `stichelt`). Gejagt wird nur ab drei Kämpfern, das Duell bleibt, wie es ist. */
  jagtGerade(f) { return !!f && f === this.gegner && f.gejagt; }
  /** Wo er das Ziel vermutet: Die Vorstellung wandert langsam um den wahren Ort. */
  peile(f) { const n = this.S.daneben; if (!n) return f; if (!this.fehler || this.zeit > this.fehler.bis) { const w = this.zufall() * 6.3, d = this.zufall() * n * 1.6; this.fehler = { bis: this.zeit + .3 + this.zufall() * .5, x: Math.cos(w) * d, y: Math.sin(w) * d * .8 }; } return { ...f, x: f.x + this.fehler.x, y: f.y + this.fehler.y }; }

  /** Ein fremder Fels steht zwischen ihm und dem Feind: weg damit, wenn er in Reichweite ist. */
  raeume(f) {
    const { ich, k } = this; if (!k.dinge.length) return null; const d = deckung(k, ich.x, ich.y, f.x, f.y, q => q.von !== ich); if (!d) return null; const [t, weit] = RAEUMEN[ich.id];
    const [r, quer] = this.besteRichtung(d.x, d.y); return abstand(ich, d.x, d.y) < weit && quer < 11 && this.zufall() < .6 ? [t, r] : null;      // liegt er neben der Schusslinie, träfe er ihn nicht
  }
  /** Weg von allem, was gleich wehtut; null = nichts los. */
  gefahr() {
    const { k, ich } = this, feinde = k.andere(ich); let x = 0, y = 0; const flieh = (px, py, r) => { const d = abstand(ich, px, py); if (d >= r) return; const s = (r - d) / r + .4, l = Math.hypot(ich.x - px, ich.y - py) || 1; x += (ich.x - px) / l * s || this.seite; y += (ich.y - py) / l * s; };
    const S = (L) => (ich.blind > 0 ? L.filter(o => this.sieht(o)) : L);
    for (const q of S(k.kreuze)) if (q.t > this.reaktion && !this.harmlos(q) && this.geahnt(q, this.jagtGerade(q.von) ? .97 : .7)) flieh(q.x, q.y, this.weite(q, KNALL + 10));
    for (const q of k.knaelle) if (!this.harmlos(q) && abstand(ich, q.x, q.y) >= q.r) flieh(q.x, q.y, this.weite(q, q.r + 8));      // nicht in den Feuerball laufen
    for (const f of feinde) {
      if (f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) flieh(f.x, f.y, this.weite(f, GROSSER_KNALL + 18, f.seit));
      if (f.id === 'monia' && f.anim === 'a' && f.teil !== 'aus' && f.seit > this.reaktion * .8) flieh(f.x, f.y, this.weite(f, 60, f.seit));
      if (f.id === 'karian' && f.anim === 's' && !f.vorbei && f.teil !== 'aus' && f.seit > this.reaktion) flieh(f.x, f.y, this.weite(f, WIRBEL + 20, f.seit));
    }
    for (const h of S(k.hagel)) if (!this.harmlos(h) && h.t > this.reaktion && this.geahnt(h, .85)) flieh(h.x, h.y, this.weite(h, h.r + 12));      // der Schatten am Boden zeigt, wo die Pfeile fallen
    for (const s of S(k.pfeile)) if (!this.harmlos(s) && s.t > .12 && this.geahnt(s, .4)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && l < 75 && q < this.weite(s, 13)) { x += -s.dy * this.seite; y += s.dx * this.seite; } }
    for (const s of S(k.risse)) if (!this.harmlos(s) && !s.erwischt.has(ich) && s.t > this.reaktion * .7 && this.geahnt(s, .7)) { const a = ich.x - s.x, b = ich.y - s.y, l = a * s.dx + b * s.dy, q = a * s.dy - b * s.dx; if (l > -4 && l < 110 && Math.abs(q) < this.weite(s, s.lang + 14)) { const v = Math.abs(q) < 3 ? this.seite : Math.sign(q); x += s.dy * v * 1.4; y -= s.dx * v * 1.4; } }
    for (const d of S(k.diener)) if (d.team !== ich.team && d.id === 'knight' && (d.anim === 'd' || d.anim === 's') && !d.zugeschlagen && d.seit > this.reaktion && this.geahnt(d.tat, .5)) flieh(d.x, d.y, this.weite(d, 34 * d.gr, d.seit));
    for (const l of S(k.lawinen)) if (!this.harmlos(l) && !l.erwischt.has(ich) && l.t > this.reaktion) { const [v, q] = lageZu(l, ich.x, ich.y); if (v < -12 || v > 95 || Math.abs(q) > this.weite(l, l.breit + 16)) continue; const s = Math.abs(q) < 4 ? this.seite : Math.sign(q), weit = l.breit - Math.abs(q) > v * .9 ? 1.2 : 0; x += (l.u[1] * s + l.u[0] * weit) * 2; y += (-l.u[0] * s + l.u[1] * weit) * 1.5; }      // vor der Lawine zur nächsten Seite hinaus, notfalls erst ein Stück vor ihr her
    for (const q of feinde) if (q.id === 'ida' && q.anim === 's' && q.seit > this.reaktion) { const f = (this.spuren.get(q) || [q])[0], V = werte('ida', 's', f.glut); if (f.anim !== 's' || this.schafftEs(f)) continue; const [l, quer] = this.linie(f.blick, ich.x, ich.y, f), [dx, dy] = ACHT[f.blick], s = (ich.x - f.x) * dy - (ich.y - f.y) * dx > 0 ? 1 : -1; if (l > 0 && l < 130 && quer < this.weite(q, V.breit + 18, q.seit)) { x += dy * s * 1.5; y -= dx * s * 1.5; } }
    for (const f of feinde) if (f.id === 'ida' && f.anim === 'w' && f.seit > this.reaktion) { const [l, q] = this.linie(f.blick, ich.x, ich.y, f); if (l > 0 && l < 130 && q < this.weite(f, 30, f.seit) && this.geahnt(f.tat, .65)) { const [dx, dy] = ACHT[f.blick], s = (ich.x - f.x) * dy - (ich.y - f.y) * dx > 0 ? 1 : -1; x += dy * s; y -= dx * s; } }
    for (const s of S(k.flammen)) if (!this.harmlos(s) && s.t > .05 && this.geahnt(s, .35)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && l < 80 && q < this.weite(s, 15)) { x += -s.dy * this.seite; y += s.dx * this.seite; } }
    for (const s of S(k.sterne)) if (!this.harmlos(s) && s.t > .1 && this.geahnt(s, .3)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && q < 14) { x += -s.dy * this.seite; y += s.dx * this.seite; } }
    this.sanft = !x && !y;      // nur Falter in der Nähe: ausweichen, aber dabei ruhig weiter angreifen
    for (const q of S(k.falter)) if (!this.harmlos(q) && !(ich.katze > 0) && q.t > this.reaktion && q.art !== 'schwarm' && !(ich.id === 'karian' && q.art === 'wolke') && this.geahnt(q, q.art === 'passiv' ? .85 : .3)) flieh(q.x, q.y, 26);
    for (const f of feinde) if (f.anim === 'falter' && f.seit > this.reaktion) flieh(f.x, f.y, 52);
    for (const b of k.boeen) if (!this.harmlos(b) && b.t > .12 && this.geahnt(b, .4) && abstand(ich, b.x, b.y) < 70) { x += -b.dy * this.seite; y += b.dx * this.seite; }
    if (ich.katze > 0) for (const f of feinde) flieh(f.x, f.y, f.id === 'beato' && ich.id === 'karian' ? 45 : 90);      // als Kätzchen bleibt nur Weglaufen
    if (!x && !y) return null;
    const l = Math.hypot(x, y), [zx, zy] = innen(k.arena, ich.x + x / l * 30, ich.y + y / l * 30);      // an der Wand entlang statt dagegen
    if (Math.hypot(zx - ich.x, zy - ich.y) < 12) { const [mx, my] = mitteVon(k.arena); return [-y / l * this.seite + (mx - ich.x) * .01, x / l * this.seite + (my - ich.y) * .01]; }
    return [zx - ich.x, zy - ich.y];
  }
  /** Nutzt er diesen Treffer für einen zweiten? Je Treffer einmal entschieden. */
  setztNach() { if (this.S.kombo >= 1) return true; const t = this.zeit - this.ich.seit; if (Math.abs(t - (this.schlagZeit || -9)) > .2) { this.schlagZeit = t; this.nachsetzen = this.zufall() < this.S.kombo; } return this.nachsetzen; }
  /** Kommt das von ihm selbst oder seinem Partner? Nur die eigene Bombe (`zuender`) ist trotzdem gefährlich. */
  harmlos(q) { return !!q.von && (q.von === this.ich ? q.zuender === undefined : q.von.team === this.ich.team); }
  /** Steht der Feind gerade offen da (mitten in einer Aktion, deren Schlag vorbei ist, oder wehrlos)? Das bestraft er am liebsten; wer sich drückt (`gejagt`, ziele.js), auf den geht er genauso entschlossen los. */
  offen(f) { return f.gejagt || f.katze > 0 || f.hilflos || (f.aktiv && f.vorbei); }
  /** Holt der Feind lange zu etwas Großem aus (Big Bang, Wirbelattacke)? Dann stören, was das Zeug hält. */
  laedt(f) { return (f.id === 'bartas' && f.anim === 'a') || (this.ich.id !== 'bartas' && f.id === 'karian' && f.anim === 's' && f.teil === 'an' && f.seit < .5) || (f.id === 'ida' && f.anim === 's' && !f.vorbei && this.schafftEs(f)); }
  /** Wie viele Gegner stehen höchstens r weit von (x, y)? Gegen einen Trupp Skelette lohnt sich alles, was in die Fläche geht. */
  trupp(r, x = this.ich.x, y = this.ich.y) { return this.k.diener.length ? this.k.andere(this.ich).filter(a => abstand(a, x, y) < r).length : 1; }
  /** Kommt er noch rechtzeitig, um Idas Lawine zu stören? Sonst geht er ihr lieber gleich aus der Bahn (`gefahr`). */
  schafftEs(f) { const { ich } = this, d = abstand(ich, f.x, f.y), [startup, weit] = { monia: [.14, 86], bartas: [.14, 34], beato: [.2 + d / 100, 130], karian: [.38, 68], ida: [.3, 50], sett: [.3, 56] }[ich.id]; return werte('ida', 's', f.glut).vor - f.seit - this.reaktion > startup + .08 + Math.max(0, d - weit) / ich.art.tempo; }
  monia(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = this.laedt(f), offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return d < 30 && z < .7 ? ['d', r] : d < 92 && quer < 14 && z < .5 ? ['s', r] : null;      // getroffen: nachsetzen
    if (this.trupp(42) > 1 && !laedt && z < .5) return ['a', r]; if (d < 28 && this.nah > this.zoegern) return z < .85 ? ['d', r] : ['a', r];
    if (d > 26 && d < 92 && quer < 10 && (laedt || offen || z < (f.id === 'ida' ? .5 : .22))) return ['s', r];
    if (d < 52 && !laedt && z < (offen ? .3 : .08)) return ['a', r];
    const schwaerme = k.falter.filter(q => !this.harmlos(q) && abstand(ich, q.x, q.y) < 90); if (schwaerme.length) { const [e] = this.besteRichtung(schwaerme[0].x, schwaerme[0].y), n = schwaerme.filter(q => { const [l, s] = this.linie(e, q.x, q.y); return l > 0 && s < 12; }).length; if (z < n * .14) return ['w', e]; }      // Falter vom Himmel holen, am liebsten mehrere auf einmal
    if (quer < 9 && d > 34 && d < 165 && (laedt || z < (f.id === 'beato' || f.id === 'sett' ? .1 : .3))) return ['w', r];
    return null;
  }
  bartas(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = (f.id === 'bartas' && f.anim === 'a') || (f.id === 'ida' && this.laedt(f)), offen = this.offen(f), z = this.zufall();
    if (ich.abbruch) return z < .5 ? ['s', r] : ['w', r];      // mit langem Arm getroffen: gleich eine Bombe hinterher
    if (d < 37 && this.nah > this.zoegern && (d > 25 || (z < .4 && ich.lp > 20))) return ['d', r];      // am liebsten mit ausgestreckter Faust, sonst explodiert er mit
    if (d < 40 && ich.panzer > 1.1 && this.nah > this.zoegern && z > .55) return ['a', r];      // taumelfest und bedrängt: Haken stoppen ihn jetzt nicht
    if (d < GROSSER_KNALL - 2 && (f.anim === 'schleudern' ? z < .25 : z < .015)) return ['a', r];
    const [x, y] = innen(k.arena, f.x + f.vx * .55, f.y + f.vy * .55), e = abstand(ich, x, y), [q, neben] = this.besteRichtung(x, y);      // Kreuze brauchen Zeit: dorthin, wo der Feind gleich ist
    if (k.kreuze.length < 4) {
      if (Math.abs(e - 46) < 28 && neben < 20 && z < (laedt || offen ? .9 : .5)) return ['w', q];
      if (e > 40 && e < 112 && neben < 32 && z > .65) return ['s', q];
      if (d < 30 && !k.kreuze.length && z < .2) return ['w', (r + 4) % 8];      // Rückzug: das Kreuz hinter sich
    }
    return null;
  }
  /** Beato hält Abstand: Wolken aus der Ferne, der Windstoß gegen Aufdringliche (am liebsten Richtung Wand), die Gestalt im richtigen Moment, und Kätzchen werden nachgesetzt. */
  beato(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = this.laedt(f), offen = this.offen(f), z = this.zufall(), fern = f.anim === 'falter';
    if (laedt && f.id === 'ida' && d > 29 && d < 140) return ['w', r];      // ein einziger Falter genügt, um die Lawine zu stören
    if (ich.abbruch) return f.id === 'bartas' ? (z < .25 ? ['a', r] : d < 32 ? ['d', r] : null) : z < .45 ? ['a', r] : ['w', r];
    const [dx, dy] = ACHT[r], [wx, wy] = innen(k.arena, f.x + dx * 75, f.y + dy * 60), wand = Math.hypot(f.x + dx * 75 - wx, f.y + dy * 60 - wy) > 12;
    if (this.trupp(60) > 1 && z < (f.id === 'sett' ? .12 : .3)) { this.halten = 2 + this.zufall() * 1.5; return ['s', r]; } if (d < 29 && this.nah > this.zoegern) return z < (f.id === 'bartas' || f.id === 'ida' ? .85 : .6) ? ['d', r] : ['a', r];
    if (quer < 13 && d < 95 && !f.hilflos && z < (laedt ? .7 : f.id === 'ida' ? (wand ? .95 : .8) : f.id === 'bartas' ? .05 : wand ? .5 : d < 50 ? .35 : .08)) return ['a', r];
    const feuer = k.flammen.find(s => !this.harmlos(s) && s.t > 0 && abstand(ich, s.x, s.y) < 60); if (feuer && z < .4) return ['a', this.besteRichtung(feuer.x, feuer.y)[0]];      // Idas Flammen ausblasen
    const eigene = k.falter.filter(q => q.von === ich && q.art === 'wolke').length; if (f.id === 'sett' && z > .25) return null;      // Falter stürzen sich auf seine Skelette: lieber selbst zu ihm hin
    if (d > (f.id === 'bartas' ? 48 : 30) && d < 150 && eigene < (f.id === 'karian' ? 8 : f.id === 'ida' ? 7 : 4) && z < (f.id === 'karian' || f.id === 'ida' ? .75 : f.id === 'bartas' ? (laedt ? .6 : .1) : offen || fern ? .8 : .45)) return ['w', r];      // Bartas ist aus der Nähe harmloser als auf Bombenweite: an ihn heran
    if (!laedt && d > (f.id === 'karian' ? 95 : 60) && d < 130 && z > (f.id === 'bartas' ? .84 : .95)) { this.halten = 1.6 + this.zufall() * 1.8; return ['s', r]; }
    return null;
  }
  /** Karian: hinter dem eigenen Fels stehen und hindurchstechen; Stacheln vor Anstürmende; der Wirbel, wenn einer zwischen ihm und Fels oder Stacheln steht oder ihm zu nahe kommt. */
  karian(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), ida = f.id === 'ida' && this.laedt(f); if (ida) return d < HIEB && quer < 12 ? ['d', r] : null; const laedt = f.id === 'bartas' && f.anim === 'a', offen = this.offen(f), z = this.zufall(), hinter = [f.x + (f.x - ich.x) / (d || 1) * 45, f.y + (f.y - ich.y) / (d || 1) * 45];
    const fels = k.dinge.filter(q => q.von === ich && !q.weg), crash = fels.some(q => abstand(q, ...hinter) < 24) || (trittauf(f) && aufStacheln(k, ...hinter, 14));
    if (laedt && d < WIRBEL - 6 && f.panzer > 0 && f.seit < .3) return ['s', r];      // gerade angefangen und gegen Haken gefeit: Der Wirbel ist knapp schneller
    if (laedt) return d < HIEB && quer < 11 && !(f.panzer > 0) && f.seit < .6 && d > 40 ? ['d', r] : d > 60 && f.seit < .4 && z < .3 ? ['w', r] : null;      // stören, solange er sich stören lässt; sonst weg oder einen Fels dazwischen
    const schwarm = k.falter.filter(q => !this.harmlos(q) && q.t > .2 && abstand(ich, q.x, q.y) < 40); if (schwarm.length > 3 && d > HIEB) { const [e] = this.besteRichtung(schwarm[0].x, schwarm[0].y); if (z < .2) return ['d', e]; }      // Falter zerschneiden, aber nicht darüber das Näherkommen vergessen
    if ((this.trupp(WIRBEL - 4) > 1 || (f.id === 'sett' && d < WIRBEL - 6)) && z < .6) return ['s', r]; if (ich.abbruch) return d < WIRBEL && z < .3 ? ['s', r] : z < .7 ? ['d', r] : null;
    if (d < WIRBEL - 4 && !laedt && z < (crash ? .55 : f.id === 'beato' ? .6 : offen || ich.taumel > 1 ? (f.id === 'monia' ? .3 : .4) : f.id === 'bartas' ? .35 : .06)) return ['s', r];      // taumelfest: jetzt stört ihn beim Ausholen kein Haken
    if (d > 22 && d < 95 && quer < 26 && trittauf(f) && !k.stacheln.some(s => s.von === ich && s.t < 4) && z < (f.id === 'beato' ? .005 : .5)) return ['a', r];
    if (d < HIEB && quer < 11 && (d > 26 || this.nah > this.zoegern)) return z < (f.id === 'bartas' ? .6 : f.id === 'beato' ? .95 : f.id === 'sett' ? .3 : .8) ? ['d', r] : null;
    if (d > 44 && d < 130 && quer < 22 && !fels.some(q => abstand(q, ich.x, ich.y) < 60) && z < (f.id === 'beato' ? .05 : fels.length < 2 ? .3 : .08)) return ['w', r];
    return null;
  }
  /** Ida: kalt hält sie Abstand, zündelt und riskiert die Lawine nur, wenn niemand sie stören kann; je heißer, desto näher will sie heran. Mit A dreht sie sich so, dass der Feind auf einer der Diagonalen steht. */
  ida(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), laedt = this.laedt(f), offen = this.offen(f), z = this.zufall(), h = glut(ich), A = werte('ida', 'a', h), weitA = A.tempo * A.leben + A.r, schraeg = (r + (this.seite > 0 ? 1 : 7)) % 8;
    const gruft = k.diener.some(q => q.team !== ich.team); if (gruft && !ich.abbruch && d > 36 && d < 85 + h * 80 && quer < 20 && z < .7) return ['w', r];      // mitten durch die Skelette hindurch zu Sett; für die Lawine lassen sie ihr keine Zeit (jeder Pfeil bricht sie ab)
    if (ich.abbruch) return d < 30 && z < .5 ? ['d', r] : d < 70 && quer < 16 ? ['a', schraeg] : d < 110 && z < .6 ? ['w', r] : null;      // getroffen: nachsetzen
    if (d < 26 + h * 5 && this.nah > this.zoegern * (1 - h * .4)) return z < .8 ? ['d', r] : ['a', schraeg];
    if (d > 28 && d < weitA * .95 && quer < 9 + h * 5 && z < (laedt || offen ? .9 : .6)) return ['a', schraeg];
    if (d > 40 && d < 95 + h * 80 && z < (laedt || offen ? .6 : .2 + h * .1)) return ['w', r];
    if (!k.lawinen.some(l => l.von === ich && l.t < 1.5) && !(gruft && (this.trupp(75) > 0 || k.diener.some(q => q.id === 'archer' && q.team !== ich.team))) && d > (f.hilflos || f.katze > 0 ? 40 : 115 - h * 35) && d < 200 && quer < 20 + h * 25 && z < .35 + h * .25) return ['s', r];
    return null;
  }
  /** Sett: Hinter seinen Skeletten bleiben, sie ersetzen, Staub einsammeln und Aufdringliche wegwerfen. Erst der Knight als Schild, dann der Bard, dann Archer. Mit viel Staub darf auch das älteste Skelett gehen. */
  sett(f) {
    const { ich, k } = this, d = abstand(ich, f.x, f.y), [r, quer] = this.besteRichtung(f.x, f.y), offen = this.offen(f), z = this.zufall(), meine = skeletteVon(k, ich), hat = (id) => meine.filter(q => q.id === id).length, p = ich.pulver || 0;
    if (d < GRIFF - 2 && quer < 11 && (d > 24 || this.nah > this.zoegern) && !f.hilflos && f.id !== 'bard' && z < (this.laedt(f) ? 1 : .8)) return ['d', r]; if (ich.stumm > 0) return null;
    const ruhig = d > (f.id === 'bartas' ? 112 : 78) || offen || ich.abbruch; if (!ruhig && z > .12) return null; const weg = (r + 4) % 8, seite = (r + (this.seite > 0 ? 2 : 6)) % 8;
    if (f.id === 'bartas' && hat('knight') < 2) return ['a', r];      // seine Bomben räumen alles ab, was nicht viel aushält: zwei Knights als Schild
    if (!hat('knight')) return ['a', r]; if (!hat('bard') && d > 90) return ['s', weg]; if (meine.length < 3) return hat('archer') ? ['a', r] : ['w', seite];
    if (p > 0 && z < .12 + p * .12) return z < .1 ? ['w', seite] : ['a', r]; return null;
  }
  /** Der Staub, den er gleich holen geht: nah bei ihm und nicht neben dem Feind. */
  staub(f) { const { ich, k } = this; let best = null, n = 130; for (const s of k.staub) if (s.von === ich && !s.weg) { const w = abstand(ich, s.x, s.y); if (w < n && abstand(f, s.x, s.y) > Math.min(46, w + 12)) { n = w; best = s; } } return best; }
  /** Der Weg zum Ziel, um Felsen und Stacheln herum: aus 16 Richtungen die beste. Stacheln kosten viel, sind aber nicht verboten: Ist der Feind offen, geht es nicht weiter oder ist er auf der Flucht (eilig), geht er durch. */
  umweg(x, y, f, eilig = false) {
    const { ich, k } = this; if (!k.dinge.length && !k.stacheln.length && !k.feuer.length && !k.staub.length) return [x, y]; const l = Math.hypot(x, y); if (l < 1) return [x, y]; const auf = trittauf(ich), drauf = auf && heikel(k, ich.x, ich.y, ich), teuer = ich.id === 'karian' && k.stacheln.some(q => q.von === ich) ? (drauf ? .8 : this.stockt > 1.2 ? .5 : 2.6) : eilig ? .25 : drauf ? .5 : this.offen(f) ? .7 : this.stockt > 1.2 ? .4 : 1.6; let best = null;
    const offen = this.offen(f); for (let i = 0; i < 16; i++) {      // Idas Bodenfeuer tut kaum weh: ein kleiner Bogen, aber nie ein Hindernis
      const w = i * Math.PI / 8, ux = Math.cos(w), uy = Math.sin(w); let p = 1 - (ux * x + uy * y) / l - (this.weg === i ? .12 : 0);
      for (const weit of [10, 20, 30]) { if (weit > l + 8) break; const px = ich.x + ux * weit, py = ich.y + uy * weit * .8, [ix, iy] = innen(k.arena, px, py); if (Math.hypot(ix - px, iy - py) > 2) p += .5; if (dingBei(k, px, py, 7)) p += weit < 20 ? 3 : 1.2; if (auf && heikel(k, px, py, ich)) p += teuer * (weit < 20 ? 1 : .5); if (auf && !offen && k.feuer.length && inFlammen(k, px, py, ich)) p += .3; if (auf && !offen && k.staub.length && !(ich.blind > 0) && k.staub.some(s => s.von.team !== ich.team && abstand(s, px, py) < 14)) p += .45; }
      if (!best || p < best[0]) best = [p, ux, uy, i];
    }
    this.weg = best[3]; if (best[0] > 2.2 && !drauf && !eilig) return [0, 0];      // lieber kurz warten, bis die Stacheln weg sind
    return [best[1] * l, best[2] * l];
  }
  /** Als großer Falter: dicht um den Feind kreisen, bis der Schwarm aufgebraucht ist oder es brenzlig wird. */
  alsFalter(f, dt, aus) {
    const { ich, k } = this; if (ich.anim === 's') { aus.halt = 's'; return aus; } this.halten -= dt; const voll = k.falter.filter(q => q.von === ich && q.art === 'schwarm').length, brenzlig = (f.id === 'bartas' && f.anim === 'a' && f.seit > this.reaktion) || k.kreuze.some(q => q.t > this.reaktion && !this.harmlos(q) && abstand(ich, q.x, q.y) < 36);
    if (this.halten > 0 && voll > 3 && !brenzlig) aus.halt = 's'; const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x) + this.seite * .9, r = f.katze > 0 ? 12 : 17, [x, y] = innen(k.arena, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r * .8); aus.x = x - ich.x; aus.y = (y - ich.y) / .8; return aus;
  }
  /** Wie nah will er heran, nach Profil und Lage? L = Abstände, aus denen dieser Kämpfer sonst wählt. */
  laune(L) {
    const { ich, k, P } = this, z = P.scheu || P.drang || P.rueckzug ? this.zufall() : 1, dicht = Math.min(...L), fern = Math.max(...L, 70); if (this.gegner && this.gegner.gejagt) return dicht;      // dem läuft er nach
    const umzingelt = k.andere(ich).filter(f => abstand(ich, f.x, f.y) < 75).length > 1; if (ich.lp < ich.lpMax * P.rueckzug && z < .6) return fern + 25;
    if (z < P.scheu * (umzingelt ? 2 : 1)) return fern + 15; if (z < P.scheu + P.drang) return dicht; return L[Math.floor(this.zufall() * L.length)];
  }
  /** Wohin? Die Laune (`naehe`) wechselt alle ein bis zwei Sekunden: meistens rangehen, manchmal auf Abstand. */
  platz(f) {
    const { ich, k } = this; if (ich.id === 'sett') { const s = this.staub(f); if (s) return [s.x, s.y]; }
    if (this.zeit > (this.launeBis || 0)) { this.launeBis = this.zeit + 1 + this.zufall() * 1.4; const L = { bartas: [30, 30, 30, 50], monia: f.id === 'beato' ? [16, 16, 16, 16, 60] : f.id === 'karian' ? [14, 14, 16, 16] : f.id === 'ida' || f.id === 'sett' ? [12, 14, 16] : [18, 18, 18, 60, 95], beato: f.id === 'sett' ? [14, 16, 18] : f.id === 'bartas' ? [16, 16, 16, 110] : f.id === 'ida' ? [38, 45, 52] : f.id === 'karian' ? [88, 92, 98] : [16, 16, 60, 80, 100], sett: f.id === 'bartas' ? [155, 165, 175] : [105, 120, 135, 90], ida: f.id === 'sett' ? [30, 45, 60] : f.id === 'karian' ? [95, 110, 120] : glut(ich) < .45 ? [45, 55, 90, 30] : [18, 22, 30, 75], karian: f.id === 'sett' ? [18, 24, 30] : f.id === 'bartas' ? [44, 50, 64] : f.id === 'monia' ? [50, 56, 66] : f.id === 'beato' ? [22, 26, 30] : [50, 50, 54, 40, 90] }[ich.id]; this.naehe = this.laune(L); }
    if (f.gejagt) { const weit = abstand(ich, f.x, f.y), rang = k.figuren.filter(q => q.zielt === this.gegner && q !== ich && abstand(q, f.x, f.y) < weit).length, [x, y] = innen(k.arena, f.x + f.vx * VORAUS[rang] * Math.min(1, weit / 60), f.y + f.vy * VORAUS[rang] * Math.min(1, weit / 60)); if (weit > 34) return [x, y]; }      // eine Treibjagd: Der Nächste läuft ihm nach, die anderen schneiden ihm den Weg ab
    const nah = f.anim === 'falter' ? 95 : this.offen(f) || (f.id === 'ida' && this.S.stoert && this.laedt(f)) ? { bartas: 30, monia: 16, beato: f.id === 'karian' ? 92 : 45, karian: 44, ida: 24, sett: this.laedt(f) ? 44 : 90 }[ich.id] : this.naehe;
    if (ich.id === 'karian' && f.anim !== 'falter' && !(this.deckungAus > this.zeit)) { const q = k.dinge.find(q => q.von === ich && abstand(q, f.x, f.y) < HIEB - 12 && abstand(q, ich.x, ich.y) < 70); if (q) { const l = Math.hypot(q.x - f.x, q.y - f.y) || 1; return innen(k.arena, q.x + (q.x - f.x) / l * 21, q.y + (q.y - f.y) / l * 17); } }      // Deckung: der Fels zwischen ihm und dem Feind
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), frei = (x, y) => !k.kreuze.some(q => !this.harmlos(q) && abstand(q, x, y) < this.weite(q, KNALL + 8)) && !dingBei(k, x, y, 7) && !(trittauf(ich) && aufStacheln(k, x, y, undefined, ich)), ort = (dreh) => { const r = Math.round((w + this.seite * .25) / (Math.PI / 4) + dreh) * Math.PI / 4; return innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8); };
    let [x, y] = ort(0); if (!frei(x, y)) { const a = [1, -1, 2, -2, 3, -3, 4].map(ort).find(q => frei(...q)); if (!a) return null; [x, y] = a; }      // dort liegt eine Bombe: von einer anderen Seite heran
    if (abstand(f, x, y) < nah * .6) [x, y] = mitteVon(k.arena);      // in die Ecke gedrängt: zurück zur Mitte
    return [x, y];
  }
  /** Ein Bild: {x, y} Laufrichtung (0, 0 = stehen), taste oder null, blick. */
  schritt(dt) {
    const { ich } = this, echt = this.feind, aus = { x: 0, y: 0, taste: null, blick: null, halt: null }; this.ruhe -= dt; this.denk -= dt; this.zielUhr -= dt; if (!echt || ich.anim === 'ko') return aus; let f = this.peile(this.merke(echt, dt));
    if (echt.gejagt) { const t = this.reaktion + .1, [x, y] = innen(this.k.arena, f.x + f.vx * t, f.y + f.vy * t); f = { ...f, x, y, gejagt: true }; }      // wer gleichmäßig davonläuft, auf den lässt sich vorhalten
    if (ich.id === 'beato' && (ich.anim === 's' || ich.anim === 'falter')) return this.alsFalter(f, dt, aus);
    if (ich.hilflos) { this.ruhe = Math.max(this.ruhe, this.fang = this.fang || .08 + this.zufall() * .2); } else this.fang = 0;      // getroffen: erst einmal fangen
    if (abstand(ich, f.x, f.y) < (ich.id === 'bartas' ? 37 : 30)) this.nah += dt; else { this.nah = 0; this.zoegern = .06 + this.zufall() * .24 + this.S.zoegern; }
    if (ich.schutz > 0 && !this.steht) { this.steht = true; if (this.zufall() < .55) { this.ruhe = 0; this.nah = Math.max(this.nah, this.zoegern + .01); } } else if (!(ich.schutz > 0)) this.steht = false;      // aufgestanden und noch geschützt: gern gleich kontern
    const g = this.gefahr(), laedt = this.S.stoert && this.laedt(f), kombo = ich.abbruch && this.setztNach();
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt || kombo) && (!g || laedt || this.sanft) && !(f.schutz > .1)) { let t = this.raeume(f) || this[ich.id](f); if (t && ich.stumm > 0 && magisch(ich.id, t[0])) t = abstand(ich, f.x, f.y) < 30 ? ['d', this.besteRichtung(f.x, f.y)[0]] : null; if (t) {      // stumm: Dann bleibt nur die Faust
         [aus.taste, aus.blick] = t; this.ruhe = (ich.id === 'karian' && f.id === 'beato' ? .25 : ich.id === 'sett' || f.id === 'sett' ? .6 : 1) * this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g && !(ich.id === 'sett' && laedt && f.seit < .55 && abstand(ich, f.x, f.y) < 95)) { aus.x = g[0]; aus.y = g[1] / .8; }      // Sett greift sich lieber den, der auflädt, als vor ihm wegzulaufen
    else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if ((aus.x || aus.y) && !aus.taste) { [aus.x, aus.y] = this.umweg(aus.x, aus.y, f, !!g && !this.sanft); }      // wer flieht, läuft auch über Stacheln
    const fern = abstand(ich, f.x, f.y); if (fern < (this.rekord || 1e9) - 8 || fern < 50) { this.rekord = fern; this.stockt = 0; } else { this.stockt = (this.stockt || 0) + dt; }
    if (f.lp !== this.lpVorher) { this.lpVorher = f.lp; this.still = 0; } else if ((this.still = (this.still || 0) + dt) > 6) { this.still = 0; this.deckungAus = this.zeit + 4; }      // sechs Sekunden ohne Treffer: heraus aus der Deckung, sonst belauern sich zwei Karians ewig
    { if (this.stockt > 4) { this.rekord = fern; this.stockt = 0; } }      // kommt er dem Feind nicht näher? Dann werden ihm Stacheln egal (`umweg`)
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
