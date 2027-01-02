// THE PIXEL CUP, Kern: der Computergegner. Er spielt mit menschlicher Wahrnehmung (Spielgestalter 1.1.2027: er schlug im Nahkampf schneller zu, als ein Mensch kann):
// Er sieht den Feind so, wie er vor `reaktion` Sekunden war (`bild`), zielt also auch dorthin, wartet im Nahkampf noch einen zufälligen Moment (`zoegern`) und braucht nach
// einem Treffer kurz, um sich zu fangen. Er drückt dieselben Tasten und hat dieselben Startup- und End-Lags. Reihenfolge: ausweichen → stören, wenn Bartas auflädt → angreifen, wenn etwas treffen würde → sich in eine gute Lage bringen.
// WEN er angreift und wie mutig er ist (Profil, Aggro), steht in ziele.js, wie GUT er spielt (Easy, Medium, Hard), in stufen.js; hier geht es nur darum, WIE. Ausgewichen wird vor allen Gegnern, nicht nur vor dem Ziel.
import { ACHT, ART, richtung } from './figur.js';
import { abstand, KNALL } from './kampf.js';
import { innen, mitteVon } from './arenen.js';
import { aufStacheln, deckung, dingBei, trittauf } from './objekte.js';
import { inFlammen } from './ida.js';
import { SICHT, magisch } from './sett.js';
import { KOPF } from './kaempfer/alle-cpu.js';
import { DATEN } from './kaempfer/alle-daten.js';
import { PROFILE, waehleZiel } from './ziele.js';
import { STUFEN } from './stufen.js';
/** Haken mit Rang ([[Rang, Funktion], …]) aller Kämpfer, geordnet und einmal gesammelt (wie in kampf.js). */
const lager = {}; const gereiht = (name) => lager[name] || (lager[name] = Object.values(KOPF).flatMap(q => q[name] || []).sort((a, b) => a[0] - b[0]).map(q => q[1]));
/** Ein Eintrag aus cpu.js des Kämpfers ist eine feste Zahl bzw. Liste oder eine Funktion (c, f). */
const wert = (q, ...a) => (typeof q === 'function' ? q(...a) : q);
const heikel = (k, x, y, ich) => aufStacheln(k, x, y, undefined, ich);

const VORAUS = [.3, 1.1, .7];      // Treibjagd: So viele Sekunden voraus zielt der nächste, der zweite, der dritte Jäger

export class Cpu {
  /** zufall: 0..1 wie Math.random (Tests nehmen einen festen). profil: Name aus PROFILE (ziele.js), stufe: aus STUFEN (stufen.js). */
  /** Wie sich ein Kämpfer als CPU verhält und was an ihm gefährlich ist, steht in js/kaempfer/<id>/cpu.js; hier ist, was alle teilen. */
  constructor(kampf, ich, { stufe = 'hard', reaktion = STUFEN[stufe].reaktion, pause = .35, zufall = Math.random, profil = 'ausgeglichen' } = {}) { const P = PROFILE[profil], S = STUFEN[stufe]; Object.assign(this, { k: kampf, ich, reaktion, P, S, irrtum: new Map(), pause: pause * P.pause * S.pause, zufall, gegner: null, zielUhr: 0, ruhe: .5 + zufall() * .5, denk: 0, seite: zufall() < .5 ? 1 : -1, ziel: null, mut: 1, gesehen: new WeakMap(), zeit: 0, spuren: new Map(), nah: 0, zoegern: .3 }); }
  /** So hat er sein Ziel vor Augen: Ort und Tun von eben, nicht von jetzt. Er behält alle Gegner im Blick, darum sieht er auch ein neues Ziel gleich richtig. */
  merke(ziel, dt) { this.zeit += dt; let sicht = null; for (const f of this.k.andere(this.ich)) { const s = this._merke(f); if (f === ziel) sicht = s; } return sicht; }
  _merke(f) {
    let spur = this.spuren.get(f); if (!spur) this.spuren.set(f, spur = []); if (spur.length && !this.sieht(f)) return spur[spur.length - 1];      // geblendet: Er weiß nur noch, wo der Feind zuletzt war
    spur.push({ zeit: this.zeit, id: f.id, x: f.x, y: f.y, vx: f.frei ? f.vx : 0, vy: f.frei ? f.vy : 0, anim: f.anim, seit: f.seit, hilflos: f.hilflos, aktiv: f.aktiv, schutz: f.schutz, lp: f.lp, vorbei: f.zugeschlagen, katze: f.katze, art: f.art, fliegt: f.fliegt, teil: f.teil, panzer: f.panzer, blick: f.blick, herr: f.herr, segen: f.segen, ...(KOPF[f.id] && KOPF[f.id].zeigt ? KOPF[f.id].zeigt(f) : null) });
    while (spur.length > 1 && spur[1].zeit <= this.zeit - this.reaktion) spur.shift(); return spur[0];
  }
  /** Blind (Setts Knochenstaub) nimmt er nur wahr, was ganz nah ist. */
  sieht(o) { return !(this.ich.blind > 0) || abstand(this.ich, o.x, o.y) < SICHT; }
  /** Setts Skelette stehen im Weg, und der Bard macht alle anderen zäh: Wer ihm näher ist als der Feind selbst, auf den geht er erst los. */
  stoerer(ziel) { const { ich } = this, D = this.k.diener.filter(d => d.team !== ich.team && !d.weg && !(d.segen > 0)); if (!D.length || this.zufall() < (KOPF[ich.id].stoerer ?? .75)) return null; const weit = ziel ? abstand(ich, ziel.x, ziel.y) : 1e9; let best = null, n = 1e9; for (const d of D) { const [vorrang, umkreis] = ART[d.id].lockt || [0, 34], a = abstand(ich, d.x, d.y), w = a + d.lp * .8 - vorrang; if (a < umkreis && a < weit - 8 && w < n) { n = w; best = d; } } return best; }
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
    const { ich, k } = this; if (!k.dinge.length) return null; const d = deckung(k, ich.x, ich.y, f.x, f.y, q => q.von !== ich); if (!d) return null; const [t, weit] = DATEN[ich.id].raeumt;
    const [r, quer] = this.besteRichtung(d.x, d.y); return abstand(ich, d.x, d.y) < weit && quer < 11 && this.zufall() < .6 ? [t, r] : null;      // liegt er neben der Schusslinie, träfe er ihn nicht
  }
  /** Weg von allem, was gleich wehtut; null = nichts los. */
  gefahr() {
    const { k, ich } = this, feinde = k.andere(ich), h = { x: 0, y: 0, feinde, flieh: (px, py, r) => { const d = abstand(ich, px, py); if (d >= r) return; const s = (r - d) / r + .4, l = Math.hypot(ich.x - px, ich.y - py) || 1; h.x += (ich.x - px) / l * s || this.seite; h.y += (ich.y - py) / l * s; }, sichtbar: (L) => (ich.blind > 0 ? L.filter(o => this.sieht(o)) : L) };
    for (const q of h.sichtbar(k.kreuze)) if (q.t > this.reaktion && !this.harmlos(q) && this.geahnt(q, this.jagtGerade(q.von) ? .97 : .7)) h.flieh(q.x, q.y, this.weite(q, KNALL + 10));
    for (const q of k.knaelle) if (!this.harmlos(q) && abstand(ich, q.x, q.y) >= q.r) h.flieh(q.x, q.y, this.weite(q, q.r + 8));      // nicht in den Feuerball laufen
    for (const f of feinde) { const K = KOPF[f.id]; if (K && K.warnt) K.warnt(this, f, h); }
    for (const g of gereiht('gefahren')) g(this, h); this.sanft = !h.x && !h.y;      // ab hier nur noch Kleinkram (Falter …): ausweichen, aber dabei ruhig weiter angreifen
    for (const g of gereiht('sanfte')) g(this, h);
    if (ich.katze > 0) for (const f of feinde) h.flieh(f.x, f.y, f.id === 'beato' && ich.id === 'karian' ? 45 : 90);      // als Kätzchen bleibt nur Weglaufen
    const { x, y } = h;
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
  laedt(f) { const K = KOPF[f.id]; return !!(K && K.laedt && K.laedt(this, f)); }
  /** Wie viele Gegner stehen höchstens r weit von (x, y)? Gegen einen Trupp Skelette lohnt sich alles, was in die Fläche geht. */
  trupp(r, x = this.ich.x, y = this.ich.y) { return this.k.diener.length ? this.k.andere(this.ich).filter(a => abstand(a, x, y) < r).length : 1; }
  /** f holt seit `f.seit` Sekunden aus und schlägt nach `vor` zu: Kommt er noch rechtzeitig, um das zu stören? */
  schafftEs(f, vor) { const { ich } = this, d = abstand(ich, f.x, f.y), [startup, weit] = wert(DATEN[ich.id].stoert || [.25, 40], d); return vor - f.seit - this.reaktion > startup + .08 + Math.max(0, d - weit) / ich.art.tempo; }
  /** Vor einem Geschoss s ({x, y, dx, dy}) aus der Bahn: bis `weit` Pixel voraus, wenn es ihn auf `quer` Pixel streift. Für `gefahren` in den cpu.js der Kämpfer. */
  weicheAus(h, s, weit, quer) { const { ich } = this, [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && l < weit && q < this.weite(s, quer)) { h.x += -s.dy * this.seite; h.y += s.dx * this.seite; } }
  /** Was er jetzt drückt: [Taste, Richtung] oder null. Steht je Kämpfer in js/kaempfer/<id>/cpu.js. */
  waehle(f) { return KOPF[this.ich.id].waehle(this, f); }
  /** Der Weg zum Ziel, um Felsen und Stacheln herum: aus 16 Richtungen die beste. Stacheln kosten viel, sind aber nicht verboten: Ist der Feind offen, geht es nicht weiter oder ist er auf der Flucht (eilig), geht er durch. */
  umweg(x, y, f, eilig = false) {
    const { ich, k } = this; if (!k.dinge.length && !k.stacheln.length && !k.feuer.length && !k.staub.length) return [x, y]; const l = Math.hypot(x, y); if (l < 1) return [x, y]; const auf = trittauf(ich), drauf = auf && heikel(k, ich.x, ich.y, ich), mein = KOPF[ich.id].teuer && KOPF[ich.id].teuer(this, drauf), teuer = mein ? mein : eilig ? .25 : drauf ? .5 : this.offen(f) ? .7 : this.stockt > 1.2 ? .4 : 1.6; let best = null;
    const offen = this.offen(f); for (let i = 0; i < 16; i++) {      // Idas Bodenfeuer tut kaum weh: ein kleiner Bogen, aber nie ein Hindernis
      const w = i * Math.PI / 8, ux = Math.cos(w), uy = Math.sin(w); let p = 1 - (ux * x + uy * y) / l - (this.weg === i ? .12 : 0);
      for (const weit of [10, 20, 30]) { if (weit > l + 8) break; const px = ich.x + ux * weit, py = ich.y + uy * weit * .8, [ix, iy] = innen(k.arena, px, py); if (Math.hypot(ix - px, iy - py) > 2) p += .5; if (dingBei(k, px, py, 7)) p += weit < 20 ? 3 : 1.2; if (auf && heikel(k, px, py, ich)) p += teuer * (weit < 20 ? 1 : .5); if (auf && !offen && k.feuer.length && inFlammen(k, px, py, ich)) p += .3; if (auf && !offen && k.staub.length && !(ich.blind > 0) && k.staub.some(s => s.von.team !== ich.team && abstand(s, px, py) < 14)) p += .45; }
      if (!best || p < best[0]) best = [p, ux, uy, i];
    }
    this.weg = best[3]; if (best[0] > 2.2 && !drauf && !eilig) return [0, 0];      // lieber kurz warten, bis die Stacheln weg sind
    return [best[1] * l, best[2] * l];
  }
  /** Wie nah will er heran, nach Profil und Lage? L = Abstände, aus denen dieser Kämpfer sonst wählt. */
  laune(L) {
    const { ich, k, P } = this, z = P.scheu || P.drang || P.rueckzug ? this.zufall() : 1, dicht = Math.min(...L), fern = Math.max(...L, 70); if (this.gegner && this.gegner.gejagt) return dicht;      // dem läuft er nach
    const umzingelt = k.andere(ich).filter(f => abstand(ich, f.x, f.y) < 75).length > 1; if (ich.lp < ich.lpMax * P.rueckzug && z < .6) return fern + 25;
    if (z < P.scheu * (umzingelt ? 2 : 1)) return fern + 15; if (z < P.scheu + P.drang) return dicht; return L[Math.floor(this.zufall() * L.length)];
  }
  /** Wohin? Die Laune (`naehe`) wechselt alle ein bis zwei Sekunden: meistens rangehen, manchmal auf Abstand. */
  platz(f) {
    const { ich, k } = this; const K = KOPF[ich.id], G = KOPF[f.id] || {}, zuerst = K.zuerst && K.zuerst(this, f); if (zuerst) return zuerst;
    if (this.zeit > (this.launeBis || 0)) { this.launeBis = this.zeit + 1 + this.zufall() * 1.4; const L = wert(G.naeheGegen, this, f) || wert(K.naehe, this, f) || [18, 30, 60]; this.naehe = this.laune(L); }
    if (f.gejagt) { const weit = abstand(ich, f.x, f.y), rang = k.figuren.filter(q => q.zielt === this.gegner && q !== ich && abstand(q, f.x, f.y) < weit).length, [x, y] = innen(k.arena, f.x + f.vx * VORAUS[rang] * Math.min(1, weit / 60), f.y + f.vy * VORAUS[rang] * Math.min(1, weit / 60)); if (weit > 34) return [x, y]; }      // eine Treibjagd: Der Nächste läuft ihm nach, die anderen schneiden ihm den Weg ab
    const nah = f.anim === 'falter' ? 95 : this.offen(f) || (G.eilt && this.S.stoert && this.laedt(f)) ? wert(K.dran, this, f) ?? 20 : this.naehe;
    const eigen = K.ort && K.ort(this, f); if (eigen) return eigen;
    const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), frei = (x, y) => !k.kreuze.some(q => !this.harmlos(q) && abstand(q, x, y) < this.weite(q, KNALL + 8)) && !dingBei(k, x, y, 7) && !(trittauf(ich) && aufStacheln(k, x, y, undefined, ich)), ort = (dreh) => { const r = Math.round((w + this.seite * .25) / (Math.PI / 4) + dreh) * Math.PI / 4; return innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8); };
    let [x, y] = ort(0); if (!frei(x, y)) { const a = [1, -1, 2, -2, 3, -3, 4].map(ort).find(q => frei(...q)); if (!a) return null; [x, y] = a; }      // dort liegt eine Bombe: von einer anderen Seite heran
    if (abstand(f, x, y) < nah * .6) [x, y] = mitteVon(k.arena);      // in die Ecke gedrängt: zurück zur Mitte
    return [x, y];
  }
  /** Ein Bild: {x, y} Laufrichtung (0, 0 = stehen), taste oder null, blick. */
  schritt(dt) {
    const { ich } = this, echt = this.feind, aus = { x: 0, y: 0, taste: null, blick: null, halt: null }; this.ruhe -= dt; this.denk -= dt; this.zielUhr -= dt; if (!echt || ich.anim === 'ko') return aus; let f = this.peile(this.merke(echt, dt));
    if (echt.gejagt) { const t = this.reaktion + .1, [x, y] = innen(this.k.arena, f.x + f.vx * t, f.y + f.vy * t); f = { ...f, x, y, gejagt: true }; }      // wer gleichmäßig davonläuft, auf den lässt sich vorhalten
    const K = KOPF[ich.id], eigen = K.eigen && K.eigen(this, f, dt, aus); if (eigen) return eigen;
    if (ich.hilflos) { this.ruhe = Math.max(this.ruhe, this.fang = this.fang || .08 + this.zufall() * .2); } else this.fang = 0;      // getroffen: erst einmal fangen
    if (abstand(ich, f.x, f.y) < (K.nahkampf || 30)) this.nah += dt; else { this.nah = 0; this.zoegern = .06 + this.zufall() * .24 + this.S.zoegern; }
    if (ich.schutz > 0 && !this.steht) { this.steht = true; if (this.zufall() < .55) { this.ruhe = 0; this.nah = Math.max(this.nah, this.zoegern + .01); } } else if (!(ich.schutz > 0)) this.steht = false;      // aufgestanden und noch geschützt: gern gleich kontern
    const g = this.gefahr(), laedt = this.S.stoert && this.laedt(f), kombo = ich.abbruch && this.setztNach();
    if (this.denk <= 0) {
      this.denk = .1 + this.zufall() * .1; if (this.zufall() < .06) this.seite = -this.seite; if (this.zufall() < .1) this.mut = this.zufall();
      if (ich.bereit && (this.ruhe <= 0 || laedt || kombo) && (!g || laedt || this.sanft) && !(f.schutz > .1)) { let t = this.raeume(f) || this.waehle(f); if (t && ich.stumm > 0 && magisch(ich.id, t[0])) t = abstand(ich, f.x, f.y) < 30 ? ['d', this.besteRichtung(f.x, f.y)[0]] : null; if (t) {      // stumm: Dann bleibt nur die Faust
         [aus.taste, aus.blick] = t; this.ruhe = (wert(K.pause, this, f) ?? (KOPF[f.id] || {}).pauseGegen ?? 1) * this.pause * (.6 + this.zufall() * .8); } }
      this.ziel = this.platz(f);
    }
    if (g && !(K.bleibt && K.bleibt(this, f, laedt))) { aus.x = g[0]; aus.y = g[1] / .8; } else if (this.ziel) { const x = this.ziel[0] - ich.x, y = (this.ziel[1] - ich.y) / .8; if (Math.hypot(x, y) > (ich.frei && ich.anim !== 'idle' ? 4 : 10)) { aus.x = x; aus.y = y; } }
    if ((aus.x || aus.y) && !aus.taste) { [aus.x, aus.y] = this.umweg(aus.x, aus.y, f, !!g && !this.sanft); }      // wer flieht, läuft auch über Stacheln
    const fern = abstand(ich, f.x, f.y); if (fern < (this.rekord || 1e9) - 8 || fern < 50) { this.rekord = fern; this.stockt = 0; } else { this.stockt = (this.stockt || 0) + dt; }
    if (f.lp !== this.lpVorher) { this.lpVorher = f.lp; this.still = 0; } else if ((this.still = (this.still || 0) + dt) > 6) { this.still = 0; this.deckungAus = this.zeit + 4; }      // sechs Sekunden ohne Treffer: heraus aus der Deckung, sonst belauern sich zwei Karians ewig
    { if (this.stockt > 4) { this.rekord = fern; this.stockt = 0; } }      // kommt er dem Feind nicht näher? Dann werden ihm Stacheln egal (`umweg`)
    if (!aus.x && !aus.y && ich.anim === 'idle' && !aus.taste) ich.blick = richtung(f.x - ich.x, f.y - ich.y);
    return aus;
  }
}
