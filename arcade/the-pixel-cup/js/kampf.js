// THE PIXEL CUP, Kern: die Fähigkeiten mit Wirkung, Schaden und Effekten. Zeichnet nicht und läuft in Node.
// `fx` = laufende Effekte {art, x, y, z, t, ebene}: ebene 0 liegt auf dem Boden (unter den Figuren), 1 sortiert sich nach y ein, 2 liegt darüber.
// `klaenge` = was es seit dem letzten Abholen zu hören gab: [Name, x] (Klänge dazu in ton.js).
import { Figur, ACHT, DT, richtung } from './figur.js';
import { wende, biege, schlagrichtung, ruecke } from './zielhilfe.js';
import { HELDEN } from './helden.js';
import { innen, draussen } from './arenen.js';
import { aufsteigen, wolke, schwarm, zerstreuen, zerstoere, verwandle, windstoss, falterSchritt, boenSchritt, KATZE } from './falter.js';
import { dingeSchritt, stossAnDinge, treffDinge, dingBei, beschaedige, deckung } from './objekte.js';
import { neueUhren, verbuche, uhrenSchritt } from './ziele.js';
import { glut, werte, zuender, zickzack, kreuzfeuer, lawine, brandfaust, idaSchritt } from './ida.js';
import { beschwoere, greife, settSchritt, magisch, KNECHT } from './sett.js';
import { denke, skelettSchlag, dienerSchritt, zerfalle, gemildert, lied, SKELETT } from './skelette.js';
import { werfeFels, streue, hieb, wirbel, DREHUNG } from './karian.js';
const PROBE = { rand: [20, 42, 300, 170] };
export const abstand = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / .72);     // Kreise am Boden sind durch den Blickwinkel flach
const vom = (a, x, y, blick, kraft) => { let dx = a.x - x, dy = a.y - y; const l = Math.hypot(dx, dy); if (l < 2) [dx, dy] = [-ACHT[blick][0], -ACHT[blick][1]]; const m = Math.hypot(dx, dy); return [dx / m * kraft, dy / m * kraft * .8]; };
export const TAUMELPAUSE = 2.5;
// Halbmesser der Explosionen: so weit, wie man sie sieht (Spielgestalter 2.1.2027: sie schienen zu streifen, und nichts geschah). GLUT: So lange erwischt der Feuerball danach noch jeden, der hineinläuft; er wächst ja erst.
export const KNALL = 38, GROSSER_KNALL = 84, GLUT = .14;
const SCHUTZ = .35, FEST = 2, NACHTRITT = .6, KETTENZEIT = .6, REICHWEITE = .36;      // Sekunden Unverwundbarkeit nach dem Aufstehen; Anteil des Schadens, solange jemand schon wehrlos ist;
// FEST: Wer umgeworfen oder betäubt war, lässt sich danach so viele Sekunden nicht noch einmal umwerfen oder betäuben (Spielgestalter 2.1.2027: Monias Dash warf den
// Gegner immer wieder um, sobald er aufstand); solche Schläge tun nur noch weh. REICHWEITE: Sekunden, bis ein Luftstern verpufft.
// TAUMELPAUSE: So lange nach einem Taumeln bringt ihn kein leichter Treffer mehr aus Tritt (Spielgestalter 2.1.2027: Mit Monias D ließ sich Bartas endlos festhalten). Er nimmt Schaden,
// handelt aber weiter, und wer nur so trifft (`trifft` meldet 'steckt'), darf seinen End-Lag nicht abbrechen: Ein Haken öffnet eine Kombo, er ist nie selbst eine Endlosschleife.

export class Kampf {
  constructor(blaetter, arena = PROBE, zufall = Math.random) { Object.assign(this, { blaetter, arena, figuren: [], fx: [], kreuze: [], sterne: [], knaelle: [], falter: [], boeen: [], dinge: [], stacheln: [], flammen: [], feuer: [], lawinen: [], diener: [], staub: [], pfeile: [], hagel: [], risse: [], zufall, klaenge: [], ruckeln: 0, zeit: 0, stopp: 0, ewig: false, vorschau: false, wer: null }); }      // ewig: niemand verliert Lebenspunkte (Vorschau)
  /** team: Wer dieselbe Nummer hat, kämpft zusammen und kann sich gegenseitig nichts tun; ohne Angabe ist jeder sein eigenes Team. */
  dazu(id, x, y, blick, look = id, team = null) { const f = new Figur(id, this.blaetter[id], x, y, blick); f.lp = f.lpMax = HELDEN[id].lp; f.look = look; f.team = team === null ? 'allein' + this.figuren.length : team; neueUhren(f); this.figuren.push(f); return f; }
  zeige(art, x, y, o = {}) { const e = Object.assign({ art, x, y, z: 0, t: 0, ebene: 1 }, o); this.fx.push(e); return e; }
  ausserhalb(x, y) { return draussen(this.arena, x, y, 2); }
  schadenVon(f) { return werte(f.id, f.anim, glut(f)).schaden; }
  /** Gegner, an die f von hier aus herankommt: im Umkreis r um (x, y) und nicht hinter einem Ding. */
  erreichbar(f, x, y, r) { return this.andere(f).filter(a => abstand(a, x, y) < r && !deckung(this, f.x, f.y, a.x, a.y)); }
  klang(name, x) { this.klaenge.push([name, x]); }
  /** Alles, was einen Körper hat: die Kämpfer und die Skelette, die jemand beschworen hat (skelette.js). `figuren` sind nur die Kämpfer. */
  get alle() { return this.diener.length ? [...this.figuren, ...this.diener] : this.figuren; }
  /** Nur die gegnerischen Kämpfer, ohne Skelette. */
  gegner(f) { return this.figuren.filter(a => a.team !== f.team && a.anim !== 'ko'); }
  /** Alle lebenden Gegner von f (nie Partner), auch gegnerische Skelette. REGEL: Was einen Kämpfer treffen kann, geht hierüber; was auch den Auslöser selbst trifft, über `betroffen`. */
  andere(f) { return this.alle.filter(a => a.team !== f.team && a.anim !== 'ko' && !a.weg); }
  /** Alle Lebenden, denen etwas von f wehtun kann: er selbst und seine Gegner, nicht sein Partner (Bomben, Stacheln). */
  betroffen(f) { return this.alle.filter(a => a.anim !== 'ko' && !a.weg && (!f || a === f || a.team !== f.team)); }
  /** Taste w, a, s oder d; blick = Richtung, in die sie gehen soll (sonst die, in die er schaut). Nach einem Treffer bricht nur eine ANDERE Fähigkeit den End-Lag ab (oder der
   *  nächste Haken), sonst ließe sich jemand mit demselben Dash festnageln. */
  faehigkeit(f, k, blick = null) {
    if (f.stumm > 0 && magisch(f.id, k)) { if (!(f.murrt > this.zeit)) { f.murrt = this.zeit + .5; this.klang('gehtnicht', f.x); } return false; }
    if (!f.bereit || (f.abbruch && !f.frei && k === f.taste && k !== 'd')) return false; if (blick != null) f.blick = blick; f.richt = null; if (k === 'd') { wende(this, f); f.richt = schlagrichtung(this, f); } const zeit = werte(f.id, k, glut(f));
    const ok = f.aktion(k, k === 's' && f.id === 'monia' ? .2 : k === 'a' && f.id === 'bartas' ? zeit.vor - .25 : k === 's' && f.id === 'karian' ? DREHUNG : k === 'w' && f.id === 'ida' ? zeit.dauer : 0, zeit);      // .25: die Bilder vor und nach der Ladeschleife; der Nahangriff macht einen kleinen Ausfallschritt
    if (ok) { f.schutz = Math.min(f.schutz, .12); f.taste = k; f.tat = {}; if (k === 'd') { const v = { monia: 130, bartas: 45, beato: 80, karian: 15, ida: 110, sett: 0 }[f.id]; f.vx = f.richt[0] * v; f.vy = f.richt[1] * v * .8; } if (k === 'a') this.klang({ monia: 'abheben', bartas: 'aufladen', beato: 'fluegel', karian: 'griff', ida: 'funken', sett: 'murmelt' }[f.id], f.x); if (f.id === 'sett') { f.arm = null; if (k === 'w' || k === 's') this.klang('murmelt', f.x); } if (f.id === 'ida' && (k === 'w' || k === 's')) this.klang(k === 'w' ? 'entflammt' : 'glimmt', f.x); if (k === 's' && f.id === 'karian') { f.erwischt = null; this.klang('ausholen', f.x); } if (k === 's' && f.id === 'beato') this.klang('verpuppen', f.x); } return ok;
  }
  /** Lebenspunkte abziehen, sonst nichts: Zahl anzeigen, Beatos Falter, K.O. Rückgabe: lebt er noch?
   *  von = wer das angerichtet hat (für Groll und Aggro der CPU, ziele.js). Vorgabe ist `wer`: Das ist während des Schritts einer Figur und ihres Schlags sie selbst; Geschosse, Falter, Bomben … setzen es auf ihren Werfer. */
  zieheAb(a, n, von = this.wer, fertig = false) {
    if (a.anim === 'ko' || a.weg) return false; if (!fertig) n = gemildert(this, a, n); verbuche(a, Math.min(n, a.lp), von); if (!this.ewig) a.lp = Math.max(0, a.lp - n); if (!this.ewig || this.vorschau) { this.zeige('zahl', a.x + (n < 2 ? this.zufall() * 16 - 8 : 0), a.y, { z: a.hoehe + a.z + 44, ebene: 2, n, gross: n >= 15 }); }
    if (a.id === 'ida' && a.lp > 0) { const s = Math.floor(glut(a) * 4); if (s > (a.stufe || 0)) { a.stufe = s; this.zeige('lohe', a.x, a.y, { ebene: 1, r: 7 + s * 3 }); this.klang('entflammt', a.x); } }      // wieder ein Viertel heißer: eine Stichflamme
    if (a.id === 'beato') aufsteigen(this, a, n); if (a.lp > 0) return true; if (a.herr) { zerfalle(this, a); return false; } for (const d of this.diener) if (d.herr === a) zerfalle(this, d);      // stirbt Sett, zerfallen sie mit ihm
    if (a.anim === 'falter') zerstreuen(this, a); const [x, y] = [a.vx, a.vy]; a.katze = 0; a.starte('ko', Infinity); a.vx = x; a.vy = y; this.klang('ko', a.x); return false;
  }
  /** Schaden und Rückstoß. Wer durch die Luft fliegt, kann genau einmal nachgetroffen werden. wucht zählt nur für leichte Treffer (`haelt`). Rückstoß bricht jede Aktion ab; wer gerade erst aufgestanden ist, ist kurz geschützt. */
  trifft(a, n, stoss, anim, dauer, wucht = 2) {
    if (a.anim === 'ko' || a.weg || a.schutz > 0 || (a.anim === 'schleudern' && a.nachgesetzt)) return false; if (anim === 'schleudern' && a.id === 'bard') { anim = 'treffer'; dauer = Math.min(dauer, .2); stoss = [0, 0]; } a.nachgesetzt = a.anim === 'schleudern'; if (a.hilflos) n *= NACHTRITT; n = gemildert(this, a, Math.max(1, Math.round(n)));
    if (!this.ewig && a.lp - n <= 0) { a.treffe(stoss, anim, dauer); a.blitz = .09; this.zieheAb(a, n, this.wer, true); return true; } this.zieheAb(a, n, this.wer, true);
    if (anim === 'treffer' && this.haelt(a, wucht)) { a.blitz = .09; this.klang('verletzt', a.x); return 'steckt'; }
    if (a.nachgesetzt && anim !== 'schleudern') { a.blitz = .09; a.vx += stoss[0] * .5; a.vy += stoss[1] * .5; this.klang('verletzt', a.x); return true; }      // im Flug getroffen: er fliegt weiter, sonst finge die Kette von vorn an
    if (a.anim === 'wackeln' && anim === 'wackeln') { a.blitz = .09; return true; }      // schon betäubt: die Uhr beginnt nicht von vorn
    if (a.fest > 0 && anim !== 'treffer') {
      if ((a.aktiv && a.anim === 'a') || a.wehrlosBeimLaden) { anim = 'treffer'; dauer = .1; stoss = [stoss[0] * .6, stoss[1] * .6]; }      // beim Aufladen stoppt ihn ein Wurf immer
      else { a.blitz = .09; a.drift = [stoss[0] * .5, stoss[1] * .5]; this.klang('verletzt', a.x); return 'steckt'; }      // steht fest: nur ein Stück geschoben
    }
    if (a.wehrlosBeimLaden) { dauer = Math.max(dauer, .5); this.zeige('lohe', a.x, a.y, { ebene: 2, z: 6, r: 6 }); this.klang('verpufft', a.x); }      // Idas gesammeltes Feuer verpufft: Sie taumelt länger
    if (anim === 'treffer') a.taumel = a.panzer = TAUMELPAUSE;
    if (a.anim === 'falter') zerstreuen(this, a);      // Rückstoß holt Beato aus der Falter-Gestalt
    a.treffe(stoss, anim, dauer); a.blitz = .09; a.schutz = 0; this.klang('verletzt', a.x); return true;
  }
  /** Steckt er einen leichten Treffer weg? Das hängt am Gewicht. Wucht 1 (Luftstern) bringt niemanden aus der Ruhe ins Wanken, sondern stört nur Aktionen: Sonst käme gegen
   *  Dauerfeuer keiner mehr zum Zug (Labor: 96 % Siege). Mitten in einer Aktion hält er aus, solange die Wucht, zusammengezählt über KETTENZEIT, sein `halt` nicht übersteigt: Ein
   *  Schwerer schlägt durch den ersten Haken hindurch, der zweite stoppt ihn. Als großer Falter steckt Beato einen leichten Treffer weg. Beim Aufladen (A) hält niemand etwas aus, der nicht gerade taumelfest ist; Schleudern und Betäuben wirken immer. */
  haelt(a, wucht) {
    if (a.wehrlosBeimLaden) return false;
    a.wucht = (this.zeit - (a.wuchtzeit || -9) < KETTENZEIT ? a.wucht : 0) + wucht; a.wuchtzeit = this.zeit;
    if (a.aktiv && a.anim === 'a' ? a.panzer > 0 : a.taumel > 0 || a.fest > 0) return true;      // nach einem echten Haken (nicht nach Wurf oder Verwandlung) auch beim Aufladen: So hat Bartas eine Antwort auf jemanden, der direkt an ihm D hämmert
    return a.aktiv ? a.anim !== 'a' && a.wucht <= (a.anim === 'falter' ? 2 : a.art.halt) : wucht < 2 && !a.hilflos;
  }
  /** Explosive Touch (Bartas' Passive): Was er schlägt, explodiert, und zwar dort, wo es steht. Trifft er mit ausgestreckter Faust, ist er weit genug weg; steht ihm das Ziel im
   *  Gesicht, explodiert er mit. Gilt auch für alle anderen im Umkreis. Rückgabe: hat es ihn selbst erwischt? */
  explosion(f, x, y, ziel) {
    let selbst = false;
    const { radius, weit, schaden } = HELDEN[f.id].beruehrung; this.zeige('explosion-klein', x, y + 1, { ebene: 1 }); this.zeige('brand', x, y, { ebene: 0, r: 11 }); this.ruckeln = Math.max(this.ruckeln, 4); this.klang('explosion', x); zerstoere(this, x, y, weit + 4, f); const gedeckt = this.alle.filter(a => deckung(this, x, y, a.x, a.y)); treffDinge(this, x, y, weit, schaden);
    for (const a of this.betroffen(f)) if (a !== ziel && !gedeckt.includes(a) && abstand(a, x, y) <= (a === f ? radius : weit) && (a === f || !(a.schutz > 0))) this.trifft(a, schaden, vom(a, x, y, a.blick, 170), 'schleudern', .22) && a === f && (selbst = true);
    return selbst;
  }
  /** wen(): wem sie wehtut. Wer beim Knall schon im Umkreis steht, ist damit durch; danach erwischt sie GLUT Sekunden lang nur noch, wer hineinläuft. */
  knall(x, y, r, kraft, wen, gross, schaden = 0, eigene = false) {
    const q = { x, y, r, kraft, wen, gross, schaden, von: this.wer, t: 0, durch: new Set() }; if (eigene) q.zuender = 0;      // zuender: wie beim Kreuz, sie trifft auch ihren Werfer
    this.zeige(gross ? 'explosion-gross' : 'explosion', x, y, { ebene: 1 }); this.zeige('brand', x, y, { ebene: 0, r: gross ? 34 : 15 }); this.ruckeln = Math.max(this.ruckeln, gross ? 9 : 4); this.klang(gross ? 'grosseExplosion' : 'explosion', x); if (r) zerstoere(this, x, y, r + 2, null); const gedeckt = wen().filter(a => deckung(this, x, y, a.x, a.y)); treffDinge(this, x, y, r - 4, schaden);      // wer hinter einem Fels steht, ist sicher (der Fels meistens nicht)
    for (const a of wen()) if (abstand(a, x, y) < r) { q.durch.add(a); if (!gedeckt.includes(a)) this._sprenge(q, a); } this.knaelle.push(q);
  }
  _sprenge(q, a) { this.trifft(a, q.schaden, vom(a, q.x, q.y, a.blick, q.kraft), 'schleudern', q.gross ? .4 : .24); }
  schlag(f) {
    if (f.herr) { skelettSchlag(this, f); return; }
    const weit = { monia: { w: 170, s: 100 } }[f.id], [dx, dy] = f.richt = f.anim === 'd' ? schlagrichtung(this, f) : weit && weit[f.anim] ? biege(this, f, weit[f.anim]) : ACHT[f.blick], T = (k) => HELDEN[f.id].faehig[k].schaden, W = { monia: {
      w: () => { this.sterne.push({ x: f.x + dx * 16, y: f.y + dy * 12, z: f.hoehe + 12, dx, dy, t: 0, von: f }); this.zeige('ring', f.x + dx * 15, f.y + dy * 11, { z: f.hoehe + 12, ebene: 2, blick: f.blick }); this.klang('stern', f.x); },
      a: () => { this.zeige('beben', f.x, f.y + 1, { ebene: 0 }); this.zeige('brocken', f.x, f.y, { ebene: 1 }); this.ruckeln = 8; this.klang('einschlag', f.x); treffDinge(this, f.x, f.y, 46, T('a')); for (const a of this.andere(f)) if (abstand(a, f.x, f.y) < 46 && this.trifft(a, T('a'), [0, 0], 'wackeln', .8)) f.traf = f.seit; },
      s: () => { f.vx = dx * 380; f.vy = dy * 300; f.beute = f.rammt = null; this.klang('dash', f.x); },
      d: () => { this.klang('schwung', f.x); treffDinge(this, f.x + dx * 15, f.y + dy * 11, 12, T('d')); for (const a of this.erreichbar(f, f.x + dx * 15, f.y + dy * 11, 17)) this.haken(f, a, this.trifft(a, T('d'), [dx * 190, dy * 150], 'treffer', .12)); },
    }, bartas: {
      w: () => this.kreuz(...ruecke(this, f, f.x + dx * 46, f.y + dy * 36, 60, 18, KNALL + 5), 1, T('w')),
      los: () => { this.zeige('wirbel', f.x, f.y, { z: 14, ebene: 2 }); this.knall(f.x, f.y, GROSSER_KNALL, 260, () => this.andere(f), true, T('a')); },
      s: () => [0, -1, 1].forEach((s, i) => { const [a, b] = ACHT[(f.blick + s + 8) % 8], w = s ? 58 : 84; this.kreuz(...ruecke(this, f, f.x + a * w, f.y + b * w * .78, 50, 14, KNALL + 5), .8 + i * .3, T('s')); }),
      d: () => {
        this.klang('schwung', f.x); const a = this.erreichbar(f, f.x + dx * 18, f.y + dy * 13, 19).filter(q => !(q.schutz > 0)).sort((p, q) => abstand(p, f.x, f.y) - abstand(q, f.x, f.y))[0];
        if (!a) { const d = dingBei(this, f.x + dx * 18, f.y + dy * 13, 12); if (d) { beschaedige(this, d, T('d')); this.explosion(f, d.x, d.y, null); } return; } const { x, y } = a;      // auch ein Ding explodiert, wenn er es schlägt
        const wie = this.trifft(a, T('d') + HELDEN.bartas.beruehrung.schaden, [dx * 180, dy * 144], 'schleudern', .24); if (wie && !this.explosion(f, x, y, a) && wie !== 'steckt') f.traf = f.seit;      // heil davongekommen: nachsetzen
      },
    }, beato: {
      w: () => { wolke(this, f, HELDEN.beato.faehig.w.anzahl); this.klang('wolke', f.x); },
      a: () => windstoss(this, f),
      d: () => { this.klang('schwung', f.x); treffDinge(this, f.x + dx * 15, f.y + dy * 11, 12, T('d')); for (const a of this.erreichbar(f, f.x + dx * 15, f.y + dy * 11, 17)) { const sicher = a.taumel > 0 || a.fest > 0; if (this.haken(f, a, this.trifft(a, T('d'), [dx * 120, dy * 96], 'treffer', .12)) && !sicher) verwandle(this, a, KATZE.d); } },
    }, karian: {
      w: () => werfeFels(this, f), a: () => streue(this, f), d: () => hieb(this, f), s: () => this.klang('wirbelklinge', f.x),
    }, ida: { w: () => zuender(this, f), a: () => kreuzfeuer(this, f), s: () => lawine(this, f), d: () => brandfaust(this, f) },
    sett: { w: () => beschwoere(this, f, KNECHT.w), a: () => beschwoere(this, f, KNECHT.a), s: () => beschwoere(this, f, KNECHT.s), d: () => greife(this, f) } }[f.id][f.anim]; if (W) W();
  }
  /** Ein leichter Schlag hat getroffen (wie = Rückgabe von `trifft`): Nur wer den anderen wirklich aus dem Tritt bringt, darf nachsetzen. */
  haken(f, a, wie) { if (wie) this.faust(a, f); if (wie && wie !== 'steckt') f.traf = f.seit; return wie; }
  faust(a, f) { this.zeige('faustknall', (a.x + f.x) / 2, (a.y + f.y) / 2 + 1, { z: 14, ebene: 2 }); this.stopp = .05; this.klang('faust', a.x); }
  kreuz(x, y, zuender, schaden) { [x, y] = innen(this.arena, x, y); this.kreuze.push({ x, y, t: 0, zuender, schaden, von: this.wer }); this.klang('kreuz', x); }

  schritt(dt = DT) {
    if (this.stopp > 0) { this.stopp -= dt; return; }                    // Trefferstopp: ein Wimpernschlag Stillstand gibt dem Schlag Gewicht
    this.zeit += dt; this.ruckeln = Math.max(0, this.ruckeln - dt * 22);
    uhrenSchritt(this, dt); this._wehrlos();
    for (const f of this.alle) {
      if (f.weg) continue; if (f.id === 'sett') { const b = lied(this, f); f.schwung = b ? 1 + (SKELETT.bard.lied.tempo - 1) * b.V.tempo : 1; }
      this.wer = f.herr || f; if (f.herr) denke(this, f, dt); f.schutz = Math.max(0, f.schutz - dt); f.fest = Math.max(0, (f.fest || 0) - dt); f.taumel = Math.max(0, (f.taumel || 0) - dt); f.panzer = Math.max(0, (f.panzer || 0) - dt); f.blitz = Math.max(0, (f.blitz || 0) - dt);
      f.schritt(dt); const [x, y] = innen(this.arena, f.x, f.y); f.prall = Math.hypot(f.x - x, f.y - y) > .01 ? [(f.x - x) / Math.hypot(f.x - x, f.y - y), (f.y - y) / Math.hypot(f.x - x, f.y - y)] : null; [f.x, f.y] = [x, y]; f.prallDing = null; stossAnDinge(this, f);      // prall: Richtung der Wand, gegen die er gerade drückt
      for (const e of f.ereignisse.splice(0)) {
        if (e === 'schlag') this.schlag(f);
        if (e === 'ende:a' && f.id === 'bartas') { f.starte('los'); f.dehne({ vor: .07, nach: HELDEN.bartas.faehig.a.nach }); }      // zu Ende aufgeladen, niemand hat ihn gestört
        if (e === 'ende:s' && f.id === 'beato') { f.starte('falter', Infinity); schwarm(this, f, HELDEN.beato.faehig.s.anzahl); this.zeige('verwandlung-gross', f.x, f.y, { z: 14, ebene: 2 }); this.klang('gestalt', f.x); }
        if (e === 'ende:wackeln') { f.schutz = SCHUTZ; f.fest = FEST; }
        if (e === 'aufprall') { this.zeige('staub', f.x, f.y, { ebene: 0, gross: true }); this.ruckeln = Math.max(this.ruckeln, 3); this.klang('aufprall', f.x); }
      }
      if (f.anim === 'falter' && f.gedrueckt !== 's' && f.seit > .12) { zerstreuen(this, f); f.vx = f.vy = 0; f.starte('idle'); this.zeige('verwandlung-gross', f.x, f.y, { z: 14, ebene: 2 }); this.klang('zurueck', f.x); }      // losgelassen: sofort wieder sie selbst, ohne End-Lag
      if (f.id === 'karian' && f.anim === 's' && f.teil === 'schleife') wirbel(this, f);
      if (f.id === 'ida' && f.anim === 'w') { if (f.teil === 'schleife') zickzack(this, f); else if (f.teil === 'aus') { f.vx *= .8; f.vy *= .8; if (f.traf === null && f.erwischt && f.erwischt.size) f.traf = f.seit; } }
      if (f.id === 'monia' && f.anim === 's') {
        if (f.teil === 'schleife') {
          if (!(f._geist > f.uhr - .035)) { f._geist = f.uhr; this.zeige('geist', f.x, f.y, { ebene: 1, f, bild: f.bild, reihe: f.reihe, hoehe: f.hoehe + f.z }); }
          const [dx, dy] = f.richt || ACHT[f.blick]; if (!f.beute) { f.beute = this.andere(f).find(a => abstand(a, f.x + dx * 9, f.y + dy * 7) < 15 && !(a.schutz > 0) && !deckung(this, f.x, f.y, a.x, a.y)) || null; if (f.beute) { this.faust(f.beute, f); this.trifft(f.beute, HELDEN.monia.faehig.s.schaden, [dx * 210, dy * 168], 'schleudern', .22) !== 'steckt' && (f.traf = f.seit); } }
        } else if (f.teil === 'aus' && Math.hypot(f.vx, f.vy) > 150) { f.vx *= .55; f.vy *= .55; }
      }
      if (f.anim === 'lauf' && f.teil === 'schleife') { const h = f.i % Math.ceil(f.k / 2); if (h === 0 && f._tritt !== f.i) { this.zeige('staub', f.x - ACHT[f.blick][0] * 5, f.y - ACHT[f.blick][1] * 3 + 1, { ebene: 0 }); this.klang('schritt', f.x); } f._tritt = f.i; }
      if (f.anim === 'schleudern' && f.teil === 'aus' && !f.gelandet) { f.gelandet = true; f.schutz = SCHUTZ + .2; f.fest = FEST; if (f.id === 'bartas') { this.zeige('staub', f.x, f.y, { ebene: 0, gross: true }); this.klang('aufprall', f.x); } } else if (f.anim !== 'schleudern') f.gelandet = false;
    }
    this.wer = null; this._wehrlos(); this._trenne(dt); dingeSchritt(this, dt); falterSchritt(this, dt); boenSchritt(this, dt, HELDEN.beato.faehig.a.schaden); idaSchritt(this, dt); dienerSchritt(this, dt); settSchritt(this, dt);
    for (const s of this.sterne) {
      this.wer = s.von; s.t += dt; s.x += s.dx * 460 * dt; s.y += s.dy * 368 * dt;
      if (!(s.spur > s.t - .03)) { s.spur = s.t; this.zeige('ring', s.x - s.dx * 7, s.y - s.dy * 6, { z: s.z, ebene: 1, blick: richtung(s.dx, s.dy) }); }
      zerstoere(this, s.x, s.y, 13, s.von); const a = this.andere(s.von).find(q => abstand(q, s.x, s.y) < 11 && !(q.schutz > 0)), d = a ? null : dingBei(this, s.x, s.y, 4); if (d) beschaedige(this, d, HELDEN.monia.faehig.w.schaden);
      if (a || d || s.t > REICHWEITE || draussen(this.arena, s.x, s.y, 14)) { s.weg = true; this.zeige('sternknall', s.x, s.y, { z: s.z, ebene: 2 }); this.klang('sternknall', s.x); if (a) this.trifft(a, HELDEN.monia.faehig.w.schaden, [s.dx * 90, s.dy * 70], 'treffer', .1, 1); }
    }
    this.sterne = this.sterne.filter(s => !s.weg);
    for (const k of this.kreuze) { k.t += dt; this.wer = k.von; if (k.t >= k.zuender) this.knall(k.x, k.y, KNALL, 180, () => this.betroffen(k.von), false, k.schaden, true); }
    for (const q of this.knaelle) { q.t += dt; this.wer = q.von; if (q.t < GLUT) for (const a of q.wen()) if (!q.durch.has(a) && abstand(a, q.x, q.y) < q.r) { q.durch.add(a); if (!deckung(this, q.x, q.y, a.x, a.y)) this._sprenge(q, a); } } this.knaelle = this.knaelle.filter(q => q.t < GLUT); this.wer = null;
    this.kreuze = this.kreuze.filter(k => k.t < k.zuender);
    if (this.diener.length) this.diener = this.diener.filter(d => !d.weg);
    for (const e of this.fx) { e.t += dt; if (e.t > 5) e.weg = true; } if (this.fx.length > 400) this.fx = this.fx.filter(e => !e.weg);
  }
  /** Vorführung im Auswahlschirm (`vorschau`; zusammen mit `ewig`: niemand verliert Leben, die Schadenszahlen sieht man trotzdem): Niemand ist je geschützt oder standfest, jeder Treffer zeigt seine volle Wirkung, auch im Augenblick der Landung (darum vor und nach den Figuren). */
  _wehrlos() { if (this.vorschau) for (const f of this.alle) { f.schutz = f.fest = f.taumel = f.panzer = f.katzenfrei = 0; f.nachgesetzt = false; } }
  /** Zwei Figuren stehen nie ineinander: sanft auseinanderschieben, außer jemand fliegt gerade durch die Luft oder liegt. */
  _trenne(dt) {
    const L = this.alle.filter(f => f.frei && !f.weg); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], d = abstand(a, b.x, b.y); if (d >= 13) continue; const w = d < .5 ? [1, 0] : [(b.x - a.x) / d, (b.y - a.y) / d], n = Math.min(13 - d, 90 * dt) / 2;
      a.x -= w[0] * n; a.y -= w[1] * n; b.x += w[0] * n; b.y += w[1] * n; for (const q of [a, b]) [q.x, q.y] = innen(this.arena, q.x, q.y);
    }
  }
}
